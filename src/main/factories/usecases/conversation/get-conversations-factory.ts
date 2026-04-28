import { GetConversations } from "../../../../data/use-cases/conversation/get-conversations"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"

export const makeGetConversations = (): GetConversations => {
  return new GetConversations(new ConversationsRepository())
}
