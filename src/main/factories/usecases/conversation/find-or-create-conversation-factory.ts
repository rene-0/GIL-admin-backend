import { FindOrCreateConversation } from "../../../../data/use-cases/conversation/find-or-create-conversation"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"

export const makeFindOrCreateConversation = (): FindOrCreateConversation => {
  return new FindOrCreateConversation(new ConversationsRepository())
}
