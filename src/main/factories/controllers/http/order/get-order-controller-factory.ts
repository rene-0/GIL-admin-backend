import { GetOrderController } from "../../../../../presentation/controllers/http/order/get-order-controller"
import { makeGetOrder } from "../../../usecases/order/get-order-factory"

export const makeGetOrderController = () => {
  return new GetOrderController(makeGetOrder())
}
