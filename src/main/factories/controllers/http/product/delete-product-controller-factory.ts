import { DeleteProductController } from "../../../../../presentation/controllers/http/product/delete-product-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { deleteProductSchema } from "../../../../../presentation/validation/schemas/delete-product-schema"
import { makeDeleteProduct } from "../../../usecases/product/delete-product-factory"

export const makeDeleteProductController = (): DeleteProductController => {
  return new DeleteProductController(makeDeleteProduct(), new SchemaValidator(deleteProductSchema))
}
