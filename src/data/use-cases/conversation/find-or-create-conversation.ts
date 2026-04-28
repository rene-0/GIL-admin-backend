import { Conversation } from "../../../domain/models/entities/Conversation"
import { IFindOrCreateConversation } from "../../../domain/use-cases/conversation/find-or-create-conversation"
import { FindOrCreateConversationRepository } from "../../protocols/conversation/find-or-create-conversation"

export class FindOrCreateConversation implements IFindOrCreateConversation {
  constructor(private readonly findOrCreateConversationRepository: FindOrCreateConversationRepository) {}

  async findOrCreateConversation(request: IFindOrCreateConversation.Request): Promise<IFindOrCreateConversation.Response> {
    const conversation = await this.findOrCreateConversationRepository.findOrCreateConversation(request)
    if (!conversation) {
      throw new Error("Failed to find or create conversation for contact")
    }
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
