import { Conversation } from "../../../domain/models/entities/Conversation"
import { IGetConversations } from "../../../domain/use-cases/conversation/get-conversations"
import { GetConversationsRepository } from "../../protocols/conversation/get-conversations-repository"

export class GetConversations implements IGetConversations {
  constructor(private readonly getConversationsRepository: GetConversationsRepository) {}

  async getConversations(): Promise<IGetConversations.Response> {
    const conversations = await this.getConversationsRepository.getConversations()
    return conversations.map(
      (conversation) =>
        new Conversation(
          conversation.id,
          conversation.contactId,
          conversation.adminId,
          conversation.status,
          conversation.mode,
          conversation.createdAt,
          conversation.updatedAt,
        ),
    )
  }
}
