import { GetOrdersController } from "../../../../../presentation/controllers/http/order/get-orders-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { getOrdersSchema } from "../../../../../presentation/validation/schemas/order/get-orders-schema"
import { makeGetOrders } from "../../../usecases/order/get-orders-factory"

export const makeGetOrdersController = (): GetOrdersController => {
  return new GetOrdersController(makeGetOrders(), new SchemaValidator(getOrdersSchema))
}
