import { Message } from "../../../domain/models/entities/Message"
import { ISendMessage } from "../../../domain/use-cases/message/send-message"
import { GetConfigurationRepository } from "../../protocols/configuration/get-configuration-repository"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"

export class SendMessage implements ISendMessage {
  constructor(
    private readonly findConversationById: FindConversationByIdRepository,
    private readonly sendMessageRepository: SendMessageRepository,
    private readonly configurationRepository: GetConfigurationRepository,
  ) {}

  async sendMessage(request: ISendMessage.Request): Promise<ISendMessage.Response> {
    const configuration = await this.configurationRepository.getConfiguration()

    if (!configuration) {
      throw new Error("Configuration not found")
    }

    const conversation = await this.findConversationById.findConversationById({ id: request.conversationId })

    if (!conversation) {
      throw new Error("Failed to find or create conversation for contact")
    }

    const message = await this.sendMessageRepository.sendMessage(
      {
        content: request.content,
        adminId: request.adminId,
        contactId: conversation.contactId,
        conversationId: conversation.id,
        to: conversation.contact.phoneNumber,
        sender: "agent",
      },
      {
        whatsappKey: configuration.config.whatsappKey,
        whatsappPhoneId: configuration.config.whatsappPhoneId,
        whatsappAccountId: configuration.config.whatsappAccountId,
      },
    )

    if (!message) {
      throw new Error("Failed to send message")
    }

    return new Message(
      message.id,
      message.content,
      message.type,
      message.from,
      message.sender,
      message.adminId,
      message.contactId,
      message.conversationId,
      message.sentAt,
      message.createdAt,
      message.updatedAt,
    )
  }
}
