import { Conversation } from "../../../domain/models/entities/Conversation"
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
    )
  }
}
