import { FindConversationById } from "../../../../data/use-cases/conversation/find-conversation-by-id"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"

export const makeFindConversationById = (): FindConversationById => {
  return new FindConversationById(new ConversationsRepository())
}
