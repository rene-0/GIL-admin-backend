import { UpdateOrderController } from "../../../../../presentation/controllers/http/order/update-order-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { updateOrderSchema } from "../../../../../presentation/validation/schemas/order/update-order-schema"
import { makeUpdateOrder } from "../../../usecases/order/update-order-factory"

export const makeUpdateOrderController = (): UpdateOrderController => {
  return new UpdateOrderController(makeUpdateOrder(), new SchemaValidator(updateOrderSchema))
}
