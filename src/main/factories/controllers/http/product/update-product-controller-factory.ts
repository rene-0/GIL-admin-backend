import { UpdateProductController } from "../../../../../presentation/controllers/http/product/update-product-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { updateProductSchema } from "../../../../../presentation/validation/schemas/update-product-schema"
import { makeUpdateProduct } from "../../../usecases/product/update-product-factory"

export const makeUpdateProductController = (): UpdateProductController => {
  return new UpdateProductController(makeUpdateProduct(), new SchemaValidator(updateProductSchema))
}
