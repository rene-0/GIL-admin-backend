import { Configuration } from '../../../domain/models/entities/Configuration'
import { Message } from '../../../domain/models/entities/Message'
import { ISendGeminiReply } from '../../../domain/use-cases/whatsapp/send-gemini-reply'
import { GeminiClient, Part } from '../../../infrastructure/db/postgres/helpers/gemini/gemini-client'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { FindConversationByIdRepository } from '../../protocols/conversation/find-conversation-by-id'
import { SendMessageRepository } from '../../protocols/message/send-message-repository'
import { GetOrdersByContactIdRepository } from '../../protocols/order/get-orders-by-client-id-repository'
import { GetProductsRepository } from '../../protocols/product/get-products-repository'
import { ConversationHistoryBuilder } from '../../services/whatsapp/conversation-history-builder'
import { GeminiToolExecutor } from '../../services/whatsapp/gemini-tool-executor'

const UNINTELLIGIBLE_AUDIO_REPLY = '🔔 *Mensagem Automática*\n Não consegui entender bem o áudio. Pode reenviar em texto ou em um áudio mais claro? 🎙️'

export class SendGeminiReply implements ISendGeminiReply {
  constructor(
    private readonly messageRepository: SendMessageRepository,
    private readonly findConversationByIdRepository: FindConversationByIdRepository,
    private readonly getProductsRepository: GetProductsRepository,
    private readonly getOrdersByContactIdRepository: GetOrdersByContactIdRepository,
    private readonly conversationHistoryBuilder: ConversationHistoryBuilder,
    private readonly geminiToolExecutor: GeminiToolExecutor,
    private readonly configurationRepository: GetConfigurationRepository,
  ) {}

  async sendGeminiReply({ conversationId }: ISendGeminiReply.Request): Promise<ISendGeminiReply.Response> {
    try {
      const configuration = await this.configurationRepository.getConfiguration()
      if (!configuration) {
        throw new Error('Configuration not found')
      }

      const conversation = await this.findConversationByIdRepository.findConversationById({ id: conversationId })
      if (!conversation) {
        throw new Error('Conversation not found')
      }

      const config = new Configuration(configuration.id, configuration.config, configuration.updatedAt)
      const historyResult = await this.conversationHistoryBuilder.build({ conversationId })

      const [products, contactOrders] = await Promise.all([
        this.getProductsRepository.getProducts({ active: true }),
        this.getOrdersByContactIdRepository.getOrdersByContactId({ contactId: conversation.contact.id }),
      ])
      const generatedResponse = await new GeminiClient(config, products.data, contactOrders).generateContent(historyResult.history)

      if (!generatedResponse) {
        throw new Error('Failed to generate response from Gemini')
      }

      await this.geminiToolExecutor.execute(conversation, generatedResponse)
      const finalTextResponse = this.getTextResponse(generatedResponse)

      if (!finalTextResponse) {
        return
      }

      const message = await this.sendMessage({
        content: finalTextResponse,
        sender: 'ai',
        conversation,
        configuration,
      })
      SocketIoHelper.instance.io.emit('new-message', message)
    } catch (error) {
      console.log('Error sending gemini reply:', error)
      throw error
    }
  }

  private getTextResponse(generatedResponse: Part[]): string {
    const textResponse = generatedResponse
      .map((part) => part.text?.trim())
      .filter((text): text is string => Boolean(text))
      .join('\n')

    const createdOrder = generatedResponse.some((part) => part.functionCall?.name === 'createOrder')
    return textResponse || (createdOrder ? 'Seu pedido já foi registrado e está sendo preparado na cozinha.' : '')
  }

  private async sendAutomaticMessage(
    conversation: FindConversationByIdRepository.Response,
    configuration: GetConfigurationRepository.Response,
  ): Promise<Message> {
    return await this.sendMessage({
      content: UNINTELLIGIBLE_AUDIO_REPLY,
      sender: 'automatic-unintelligible-audio-reply',
      conversation,
      configuration,
    })
  }

  private async sendMessage({
    content,
    sender,
    conversation,
    configuration,
  }: {
    content: string
    sender: 'ai' | 'automatic-unintelligible-audio-reply'
    conversation: FindConversationByIdRepository.Response
    configuration: GetConfigurationRepository.Response
  }): Promise<Message> {
    const savedMessage = await this.messageRepository.sendMessage(
      {
        content,
        adminId: undefined,
        contactId: conversation.contact.id,
        conversationId: conversation.id,
        to: conversation.contact.phoneNumber,
        sender,
      },
      {
        whatsappKey: configuration.config.whatsappKey,
        whatsappPhoneId: configuration.config.whatsappPhoneId,
        whatsappAccountId: configuration.config.whatsappAccountId,
      },
    )

    if (!savedMessage) {
      throw new Error('Failed to save outgoing message to database')
    }

    return new Message(
      savedMessage.id,
      savedMessage.content,
      savedMessage.type,
      savedMessage.from,
      savedMessage.sender,
      savedMessage.adminId,
      savedMessage.contactId,
      savedMessage.conversationId,
      savedMessage.sentAt,
      savedMessage.createdAt,
      savedMessage.updatedAt,
    )
  }
}
