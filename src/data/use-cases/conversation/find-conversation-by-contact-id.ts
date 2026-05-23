import { Contact } from "../../../domain/models/entities/Contact"
import { Conversation } from "../../../domain/models/entities/Conversation"
import { Message } from "../../../domain/models/entities/Message"
import { IFindConversationByContactId } from "../../../domain/use-cases/conversation/find-conversation-by-contact-id"
import { FindConversationByContactIdRepository } from "../../protocols/conversation/find-conversation-by-contact-id"

export class FindConversationByContactId implements IFindConversationByContactId {
  constructor(private readonly findConversationByContactIdRepository: FindConversationByContactIdRepository) {}

  async findConversationByContactId(request: IFindConversationByContactId.Request): Promise<IFindConversationByContactId.Response> {
    const conversation = await this.findConversationByContactIdRepository.findConversationByContactId(request)
    if (!conversation) return null
    return new Conversation(
      conversation.id,
      conversation.contactId,
      conversation.adminId,
      conversation.status,
      conversation.mode,
      conversation.createdAt,
      conversation.updatedAt,
      new Contact(
        conversation.contact.id,
        conversation.contact.name,
        conversation.contact.phoneNumber,
        conversation.contact.lastMessageAt,
        conversation.contact.createdAt,
        conversation.contact.updatedAt,
      ),
      conversation.latestMessage
        ? new Message(
            conversation.latestMessage.id,
            conversation.latestMessage.content,
            conversation.latestMessage.type,
            conversation.latestMessage.from,
            conversation.latestMessage.sender,
            conversation.latestMessage.adminId,
            conversation.latestMessage.contactId,
            conversation.latestMessage.conversationId,
            conversation.latestMessage.sentAt,
            conversation.latestMessage.createdAt,
            conversation.latestMessage.updatedAt,
          )
        : undefined,
    )
  }
}
