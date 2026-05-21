import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeGetContactsController } from "../factories/controllers/http/contact/get-contacts-controller-factory"
import { makeFindContactsController } from "../factories/controllers/http/contact/find-contacts-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.get("/contacts", isAuth, adaptRoute(makeGetContactsController()))
  router.get("/contacts/search", isAuth, adaptRoute(makeFindContactsController()))
}
