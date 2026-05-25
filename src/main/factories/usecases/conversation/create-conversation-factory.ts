import { CreateConversation } from "../../../../data/use-cases/conversation/create-conversation"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversation-repository"

export const makeCreateConversation = (): CreateConversation => {
  return new CreateConversation(new ConversationsRepository())
}
