import { DeleteOrderController } from "../../../../../presentation/controllers/http/order/delete-order-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { deleteOrderSchema } from "../../../../../presentation/validation/schemas/order/delete-order-schema"
import { makeDeleteOrder } from "../../../usecases/order/delete-order-factory"

export const makeDeleteOrderController = (): DeleteOrderController => {
  return new DeleteOrderController(makeDeleteOrder(), new SchemaValidator(deleteOrderSchema))
}
