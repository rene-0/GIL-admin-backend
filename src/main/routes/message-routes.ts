import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeSendMessageController } from "../factories/controllers/http/message/send-message-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.post("/messages", isAuth, adaptRoute(makeSendMessageController()))
}
