import { GetConversationsController } from "../../../../../presentation/controllers/http/conversation/get-conversations-controller"
import { makeGetConversations } from "../../../usecases/conversation/get-conversations-factory"

export const makeGetConversationsController = (): GetConversationsController => {
  return new GetConversationsController(makeGetConversations())
}
