import { UpdateConversation } from "../../../../data/use-cases/conversation/update-conversation"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"

export const makeUpdateConversation = (): UpdateConversation => {
  return new UpdateConversation(new ConversationsRepository())
}
