import { Message } from "../../../domain/models/entities/Message"
import { ISendMessageTypeReply } from "../../../domain/use-cases/whatsapp/send-message-type-reply"
import { SocketIoHelper } from "../../../presentation/helpers/SocketIoHelper"
import { GetConfigurationRepository } from "../../protocols/configuration/get-configuration-repository"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"

export class SendMessageTypeReply implements ISendMessageTypeReply {
  constructor(
    private readonly conversationRepository: FindConversationByIdRepository,
    private readonly messageRepository: SendMessageRepository,
    private readonly configRepository: GetConfigurationRepository,
  ) {}
  async sendMessageTypeReply(request: ISendMessageTypeReply.Request): Promise<ISendMessageTypeReply.Response> {
    const configuration = await this.configRepository.getConfiguration()

    if (!configuration) {
      throw new Error("Configuration not found")
    }

    const conversation = await this.conversationRepository.findConversationById({ id: request.conversationId })

    if (!conversation) {
      throw new Error("Conversation not found")
    }

    const content =
      "🔔 *Mensagem Automática*\n" +
      "No momento, este atendimento processa apenas mensagens de texto. Por favor, envie sua mensagem em formato de texto."
    const autoMessage = await this.messageRepository.sendMessage(
      {
        contactId: conversation.contactId,
        conversationId: conversation.id,
        sender: "automatic-message-type-reply",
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
      throw new Error("Failed to save Automatic message to database")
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

    SocketIoHelper.instance.io.emit("new-message", message)
  }
}
