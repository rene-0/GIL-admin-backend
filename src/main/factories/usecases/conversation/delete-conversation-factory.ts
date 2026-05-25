import { DeleteConversation } from "../../../../data/use-cases/conversation/delete-conversation"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversation-repository"

export const makeDeleteConversation = (): DeleteConversation => {
  return new DeleteConversation(new ConversationsRepository())
}
