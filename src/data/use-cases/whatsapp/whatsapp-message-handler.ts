import { AudioTranscriptionStatus, UNINTELLIGIBLE_AUDIO_TRANSCRIPTION } from '../../../domain/constants/audio-transcription'
import { Configuration } from '../../../domain/models/entities/Configuration'
import { Message } from '../../../domain/models/entities/Message'
import { IFindOrCreateConversation } from '../../../domain/use-cases/conversation/find-or-create-conversation'
import { IWhatsappMessageHandler } from '../../../domain/use-cases/whatsapp/whatsapp-message-handler'
import { bullMQManager } from '../../../infrastructure/db/postgres/helpers/bullmq'
import { SequelizeHelper } from '../../../infrastructure/db/postgres/helpers/sequelize-helper'
import { WhatsappClient } from '../../../infrastructure/db/postgres/helpers/whatsapp-client'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { FindOrCreateContactRepository } from '../../protocols/contact/find-or-create-contact'
import { UpdateContactLastMessageAtRepository } from '../../protocols/contact/update-contact-last-message-at'
import { CreateMessageRepository } from '../../protocols/message/create-message-repository'
import { FindConversationMessagesRepository } from '../../protocols/message/find-conversation-messages-repository'
import { SendMessageRepository } from '../../protocols/message/send-message-repository'
import { GetProductsRepository } from '../../protocols/product/get-products-repository'
import { FindWebhookEventByIdRepository } from '../../protocols/whatsapp/find-webhook-event-by-id'
import { TranscribeAudio } from '../../protocols/whatsapp/transcribe-audio'

export class WhatsappMessageHandler implements IWhatsappMessageHandler {
  constructor(
    private readonly findWebHookEvent: FindWebhookEventByIdRepository,
    private readonly messageRepository: CreateMessageRepository & FindConversationMessagesRepository & SendMessageRepository,
    private readonly contactsRepository: FindOrCreateContactRepository & UpdateContactLastMessageAtRepository,
    private readonly findOrCreateConversation: IFindOrCreateConversation,
    private readonly configurationRepository: GetConfigurationRepository,
    private readonly audioTranscriber: TranscribeAudio,
    private readonly getProductsRepository: GetProductsRepository,
  ) {}
  async receiveMessage(request: IWhatsappMessageHandler.Request): Promise<IWhatsappMessageHandler.Response> {
    const transaction = await SequelizeHelper.instance.sequelize.transaction()
    try {
      if (!request) {
        throw new Error('No message payload provided in the request')
      }

      const webhookEvent = await this.findWebHookEvent.findWebhookEventById({ id: request.eventId }, transaction)

      if (!webhookEvent) {
        throw new Error(`Webhook event with ID ${request.eventId} not found`)
      }

      const payload = webhookEvent.payload as IWhatsappMessageHandler.WhatsappEventPayload
      const messages = payload.entry[0].changes[0].value?.messages
      const contacts = payload.entry[0].changes[0].value?.contacts

      if (!messages) {
        console.log('WhatsApp non-message event:' /*, JSON.stringify(payload, null, 2)*/)
        await transaction.commit()
        return
      }

      if (!contacts || contacts.length === 0) {
        throw new Error('No contact information found in the WhatsApp message payload')
      }

      if (contacts && messages && contacts.length > 1) {
        console.warn('Received WhatsApp webhook with more than one contact', { contacts, messages })
      }
      const contactId = contacts[0].wa_id
      const contactName = contacts[0].profile.name

      const contact = await this.contactsRepository.findOrCreateContact({ phoneNumber: contactId, name: contactName }, transaction)

      if (!contact) {
        throw new Error('Failed to find or create contact for incoming message')
      }

      const conversation = await this.findOrCreateConversation.findOrCreateConversation({ contactId: contact.id, mode: 'ai' }, transaction)

      if (!conversation) {
        throw new Error('Failed to find or create conversation for contact')
      }

      const configuration = await this.configurationRepository.getConfiguration()
      if (!configuration) {
        throw new Error('Configuration not found')
      }

      const newMessages: Message[] = []
      for (const message of messages) {
        const media = await this.getAudioMedia({ message })

        const newMessage = await this.messageRepository.createMessage(
          {
            id: message.id,
            content: this.extractMessageContent(message),
            transcriptionStatus: message.type === 'audio' ? media?.transcription.status : undefined,
            transcription: message.type === 'audio' ? media?.transcription.transcription : undefined,
            mediaUrl: media?.url,
            mediaId: media?.id,
            mediaMimeType: media?.mimeType,
            type: message.type,
            adminId: undefined,
            from: message.from,
            contactId: contact.id,
            conversationId: conversation.id,
            sender: 'customer',
            sentAt: message.timestamp,
          },
          transaction,
        )

        await this.contactsRepository.updateContactLastMessageAt({ id: contact.id, lastMessageAt: message.timestamp }, transaction)

        if (!newMessage) {
          throw new Error('Failed to create customer message in database')
        }

        newMessages.push(
          new Message(
            newMessage.id,
            newMessage.content,
            newMessage.type,
            newMessage.from,
            newMessage.sender,
            newMessage.adminId,
            newMessage.contactId,
            newMessage.conversationId,
            newMessage.sentAt,
            newMessage.createdAt,
            newMessage.updatedAt,
            newMessage.transcription,
            newMessage.transcriptionStatus,
            newMessage.mediaUrl,
            newMessage.mediaId,
            newMessage.mediaMimeType,
          ),
        )
        if (message.type !== 'text' && message.type !== 'audio') {
          console.log('Unsupported message type', JSON.stringify(message))
          await bullMQManager.debounce(
            'automatic-message-type-reply',
            'process-message',
            `gemini-answer-${conversation.id}`,
            {
              conversationId: conversation.id,
            },
            3000,
          )
        }
      }

      if (conversation.mode === 'ai') {
        await bullMQManager.debounce(
          'automatic-conversation-reply',
          'process-conversation',
          `gemini-answer-${conversation.id}`,
          {
            conversationId: conversation.id,
            messages: newMessages,
          },
          3000,
        )
      }

      await transaction.commit()

      newMessages.map((message) => SocketIoHelper.instance.io.emit('new-message', message))
      return newMessages
    } catch (error) {
      await transaction.rollback()
      console.log('Error processing incoming WhatsApp message:', error)
      throw error
    }
  }

  private extractMessageContent(message: IWhatsappMessageHandler.Message): string {
    switch (message.type) {
      case 'text':
        return message.text?.body || ''
      case 'image':
        return message.type || ''
      case 'audio':
        return message.type || ''
      case 'video':
        return message.type || ''
      case 'document':
        return message.type || ''
      case 'location':
        return message.type
      case 'contacts':
        return message.type
      case 'sticker':
        return message.type
      default:
        return ''
    }
  }

  private async getAudioMedia({ message }: WhatsappMessageHandler.GetAudioMedia.Request): Promise<WhatsappMessageHandler.GetAudioMedia.Response> {
    if (message.type !== 'audio') {
      return undefined
    }

    const configuration = await this.configurationRepository.getConfiguration()
    if (!configuration) {
      throw new Error('Configuration not found')
    }

    const media = await new WhatsappClient(configuration.config.whatsappKey, configuration.config.whatsappPhoneId).getMediaMetadata(message.audio.id)

    const configurationModal = new Configuration(configuration.id, configuration.config, configuration.updatedAt)

    const transcription = await this.transcribeAudioMedia({
      configuration: configurationModal,
      media,
      message,
    })

    return {
      id: media.id,
      url: media.url,
      mimeType: media.mime_type,
      transcription: transcription,
    }
  }

  private async transcribeAudioMedia({
    message,
    media,
    configuration,
  }: WhatsappMessageHandler.TranscribeAudioMedia.Request): Promise<WhatsappMessageHandler.TranscribeAudioMedia.Response> {
    if (!media.id || !media.mime_type) {
      throw new Error(`Audio message ${message.id} is missing media metadata`)
    }

    const products = await this.getProductsRepository.getProducts({})
    try {
      const transcription = await this.audioTranscriber.transcribeAudio({
        configuration,
        mediaId: media.id,
        mimeType: media.mime_type,
        productsMenu: products.data,
      })

      const transcriptionStatus: AudioTranscriptionStatus = transcription === UNINTELLIGIBLE_AUDIO_TRANSCRIPTION ? 'unintelligible' : 'completed'

      return { status: transcriptionStatus, transcription }
    } catch (error) {
      console.error(`Error transcribing audio for message ${message.id}:`, error)
      return { status: 'failed', transcription: '' }
    }
  }
}

namespace WhatsappMessageHandler {
  export namespace TranscribeAudioMedia {
    export type Request = {
      message: IWhatsappMessageHandler.Message
      media: {
        id: string
        mime_type: string
      }
      configuration: Configuration
    }

    export type Response = { status: Message['_transcriptionStatus']; transcription: string }
  }
  export namespace GetAudioMedia {
    export type Request = {
      message: IWhatsappMessageHandler.Message
    }

    export type Response =
      | {
          id: string
          url: string
          mimeType: string
          transcription: { status: Message['_transcriptionStatus']; transcription: string }
        }
      | undefined
  }
}
