import { IDeleteConversation } from "../../../domain/use-cases/conversation/delete-conversation"
import { DeleteConversationRepository } from "../../protocols/conversation/delete-conversation-repository"

export class DeleteConversation implements IDeleteConversation {
  constructor(private readonly deleteConversationRepository: DeleteConversationRepository) {}

  async deleteConversation(request: IDeleteConversation.Request): Promise<IDeleteConversation.Response> {
    return await this.deleteConversationRepository.deleteConversation(request)
  }
}
