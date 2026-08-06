import { CreateOrderController } from "../../../../../presentation/controllers/http/order/create-order-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { createOrderSchema } from "../../../../../presentation/validation/schemas/order/create-order-schema"
import { makeCanCreateOrder } from "../../../usecases/can/can-create-order-factory"
import { makeCreateOrder } from "../../../usecases/order/create-order-factory"

export const makeCreateOrderController = (): CreateOrderController => {
  return new CreateOrderController(makeCreateOrder(), new SchemaValidator(createOrderSchema), makeCanCreateOrder())
}
