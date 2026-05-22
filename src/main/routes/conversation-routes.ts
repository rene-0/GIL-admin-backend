import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeGetConversationsController } from "../factories/controllers/http/conversation/get-conversations-controller-factory"
import { makeUpdateConversationController } from "../factories/controllers/http/conversation/update-conversation-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.get("/conversations", isAuth, adaptRoute(makeGetConversationsController()))
  router.put("/conversations/:id", isAuth, adaptRoute(makeUpdateConversationController()))
}
