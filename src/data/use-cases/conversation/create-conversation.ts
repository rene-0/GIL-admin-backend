import { Conversation } from "../../../domain/models/entities/Conversation"
import { ICreateConversation } from "../../../domain/use-cases/conversation/create-conversation"
import { CreateConversationRepository } from "../../protocols/conversation/create-conversation-repository"

export class CreateConversation implements ICreateConversation {
  constructor(private readonly createConversationRepository: CreateConversationRepository) {}

  async createConversation(request: ICreateConversation.Request): Promise<ICreateConversation.Response> {
    const conversation = await this.createConversationRepository.createConversation(request)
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
