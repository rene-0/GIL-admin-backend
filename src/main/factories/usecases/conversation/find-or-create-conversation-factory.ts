import { FindOrCreateConversation } from "../../../../data/use-cases/conversation/find-or-create-conversation"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversation-repository"

export const makeFindOrCreateConversation = () => new FindOrCreateConversation(new ConversationsRepository())
