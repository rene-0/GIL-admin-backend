import { Contact } from "../../../domain/models/entities/Contact"
import { Conversation } from "../../../domain/models/entities/Conversation"
import { Message } from "../../../domain/models/entities/Message"
import { IFindConversationById } from "../../../domain/use-cases/conversation/find-conversation-by-id"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"

export class FindConversationById implements IFindConversationById {
  constructor(private readonly findConversationByIdRepository: FindConversationByIdRepository) {}

  async findConversationById(request: IFindConversationById.Request): Promise<IFindConversationById.Response> {
    const conversation = await this.findConversationByIdRepository.findConversationById(request)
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
