import { Conversation } from "../../../domain/models/entities/Conversation"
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
    )
  }
}
