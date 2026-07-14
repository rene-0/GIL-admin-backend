import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeGetConfigurationController } from "../factories/controllers/http/configuration/get-configuration-controller-factory"
import { makeUpdateConfigurationController } from "../factories/controllers/http/configuration/update-configuration-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.get("/configurations", isAuth, adaptRoute(makeGetConfigurationController()))
  router.put("/configurations", isAuth, adaptRoute(makeUpdateConfigurationController()))
}
