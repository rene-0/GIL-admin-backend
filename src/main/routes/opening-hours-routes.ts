import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeGetOpeningHoursController } from "../factories/controllers/http/opening/get-opening-hours-controller-factory"
import { makeUpdateOpeningHourController } from "../factories/controllers/http/opening/update-opening-hour-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.get("/opening-hours", isAuth, adaptRoute(makeGetOpeningHoursController()))
  router.put("/opening-hours/:id", isAuth, adaptRoute(makeUpdateOpeningHourController()))
}
