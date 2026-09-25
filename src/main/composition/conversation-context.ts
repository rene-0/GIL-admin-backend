import { GetConversations } from '../../data/use-cases/conversation/get-conversations'
import { UpdateConversation } from '../../data/use-cases/conversation/update-conversation'
import { ConversationsRepository } from '../../infrastructure/db/postgres/repositories/conversation-repository'
import { GetConversationsController } from '../../presentation/controllers/http/conversation/get-conversations-controller'
import { UpdateConversationController } from '../../presentation/controllers/http/conversation/update-conversation-controller'

export const composeConversationContext = () => {
  const repository = new ConversationsRepository()
  return {
    list: new GetConversationsController(new GetConversations(repository)),
    update: new UpdateConversationController(new UpdateConversation(repository)),
  }
}

