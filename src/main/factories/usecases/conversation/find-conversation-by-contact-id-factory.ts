import { FindConversationByContactId } from "../../../../data/use-cases/conversation/find-conversation-by-contact-id"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"

export const makeFindConversationByContactId = (): FindConversationByContactId => {
  return new FindConversationByContactId(new ConversationsRepository())
}
