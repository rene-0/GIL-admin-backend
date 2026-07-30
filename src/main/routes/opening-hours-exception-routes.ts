import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeCreateOpeningHourExceptionController } from "../factories/controllers/http/opening-hour-exception/create-opening-hour-exception-controller-factory"
import { makeDeleteOpeningHourExceptionController } from "../factories/controllers/http/opening-hour-exception/delete-opening-hour-exception-controller-factory"
import { makeGetOpeningHourExceptionsController } from "../factories/controllers/http/opening-hour-exception/get-opening-hour-exceptions-controller-factory"
import { makeUpdateOpeningHourExceptionController } from "../factories/controllers/http/opening-hour-exception/update-opening-hour-exception-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.get("/opening-hour-exceptions", isAuth, adaptRoute(makeGetOpeningHourExceptionsController()))
  router.post("/opening-hour-exceptions", isAuth, adaptRoute(makeCreateOpeningHourExceptionController()))
  router.put("/opening-hour-exceptions/:id", isAuth, adaptRoute(makeUpdateOpeningHourExceptionController()))
  router.delete("/opening-hour-exceptions/:id", isAuth, adaptRoute(makeDeleteOpeningHourExceptionController()))
}
