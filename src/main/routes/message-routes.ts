import { Router } from "express"
import { adaptRoute } from "../adapters/express-route-adapters"
import { makeSendMessageController } from "../factories/controllers/http/message/send-message-controller-factory"

export default (router: Router): void => {
  router.post("/messages", /*isAuth,*/ adaptRoute(makeSendMessageController()))
}
