import { Conversation } from "../../../domain/models/entities/Conversation"
import { IUpdateConversation } from "../../../domain/use-cases/conversation/update-conversation"
import { UpdateConversationRepository } from "../../protocols/conversation/update-conversation-repository"

export class UpdateConversation implements IUpdateConversation {
  constructor(private readonly updateConversationRepository: UpdateConversationRepository) {}

  async updateConversation(request: IUpdateConversation.Request): Promise<IUpdateConversation.Response> {
    const conversation = await this.updateConversationRepository.updateConversation(request)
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
