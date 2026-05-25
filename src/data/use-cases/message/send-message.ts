import { Message } from "../../../domain/models/entities/Message"
import { ISendMessage } from "../../../domain/use-cases/message/send-message"
import { FindContactByIdRepository } from "../../protocols/contact/find-contact-by-id"
import { FindOrCreateConversationRepository } from "../../protocols/conversation/find-or-create-conversation"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"

export class SendMessage implements ISendMessage {
  constructor(
    private readonly findContactById: FindContactByIdRepository,
    private readonly findOrCreateConversation: FindOrCreateConversationRepository,
    private readonly sendMessageRepository: SendMessageRepository,
  ) {}

  async sendMessage(request: ISendMessage.Request): Promise<ISendMessage.Response> {
    const contact = await this.findContactById.findContactById({ id: request.contactId })
    const conversation = await this.findOrCreateConversation.findOrCreateConversation({ contactId: request.contactId })

    if (!conversation) {
      throw new Error("Failed to find or create conversation for contact")
    }

    if (!contact) {
      throw new Error("Contact not found")
    }

    const message = await this.sendMessageRepository.sendMessage({
      content: request.content,
      adminId: request.adminId,
      contactId: request.contactId,
      conversationId: conversation.id,
      to: contact.phoneNumber,
      sender: "agent",
    })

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
