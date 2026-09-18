import { Message } from '../../../domain/models/entities/Message'
import { ISendUnintelligibleAudioReply } from '../../../domain/use-cases/whatsapp/send-unintelligible-audio-reply'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { FindConversationByIdRepository } from '../../protocols/conversation/find-conversation-by-id'
import { ConversationHasAIMessageRepository } from '../../protocols/message/conversation-has-ai-message'
import { SendMessageRepository } from '../../protocols/message/send-message-repository'

export class SendUnintelligibleAudioReply implements ISendUnintelligibleAudioReply {
  constructor(
    private readonly conversationRepository: FindConversationByIdRepository,
    private readonly messageRepository: ConversationHasAIMessageRepository & SendMessageRepository,
    private readonly configRepository: GetConfigurationRepository,
  ) {}
  async sendUnintelligibleAudioReply(request: ISendUnintelligibleAudioReply.Request): Promise<ISendUnintelligibleAudioReply.Response> {
    const configuration = await this.configRepository.getConfiguration()

    if (!configuration) {
      throw new Error('Configuration not found')
    }

    const conversation = await this.conversationRepository.findConversationById({ id: request.conversationId })

    if (!conversation) {
      throw new Error('Conversation not found')
    }

    if (conversation.mode === 'agent') {
      return false
    }

    const hasUnintlligibleAudio = request.messages.some((message) => message.type === 'audio' && message.transcriptionStatus === 'unintelligible')

    if (hasUnintlligibleAudio) {
      const content = 'Não consegui entender seu áudio direito. 😅\n\nPoderia enviar outro áudio ou digitar o seu pedido ?'
      const autoMessage = await this.messageRepository.sendMessage(
        {
          contactId: conversation.contactId,
          conversationId: conversation.id,
          sender: 'automatic-unintelligible-audio-reply',
          to: conversation.contact.phoneNumber,
          content,
        },
        {
          whatsappAccountId: configuration.config.whatsappAccountId,
          whatsappKey: configuration.config.whatsappKey,
          whatsappPhoneId: configuration.config.whatsappPhoneId,
        },
      )
      if (!autoMessage) {
        throw new Error('Failed to save Automatic message to database')
      }

      const message = new Message(
        autoMessage.id,
        autoMessage.content,
        autoMessage.type,
        autoMessage.from,
        autoMessage.sender,
        autoMessage.adminId,
        autoMessage.contactId,
        autoMessage.conversationId,
        autoMessage.sentAt,
        autoMessage.createdAt,
        autoMessage.updatedAt,
      )

      SocketIoHelper.instance.io.emit('new-message', message)
      return true
    }

    return false
  }
}
