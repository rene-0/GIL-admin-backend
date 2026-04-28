import { CreateConversation } from "../../../../data/use-cases/conversation/create-conversation"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"

export const makeCreateConversation = (): CreateConversation => {
  return new CreateConversation(new ConversationsRepository())
}
