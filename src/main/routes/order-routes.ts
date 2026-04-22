import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeCreateOrderController } from "../factories/controllers/http/order/create-order-controller-factory"
import { makeDeleteOrderController } from "../factories/controllers/http/order/delete-order-controller-factory"
import { makeGetOrderController } from "../factories/controllers/http/order/get-order-controller-factory"
import { makeGetOrdersController } from "../factories/controllers/http/order/get-orders-controller-factory"
import { makeUpdateOrderController } from "../factories/controllers/http/order/update-order-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.post("/orders", isAuth, adaptRoute(makeCreateOrderController()))
  router.get("/orders", isAuth, adaptRoute(makeGetOrdersController()))
  router.get("/orders/:id", isAuth, adaptRoute(makeGetOrderController()))
  router.put("/orders/:id", isAuth, adaptRoute(makeUpdateOrderController()))
  router.delete("/orders/:id", isAuth, adaptRoute(makeDeleteOrderController()))
}
