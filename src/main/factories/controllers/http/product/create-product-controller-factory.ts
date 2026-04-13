import { CreateProductController } from "../../../../../presentation/controllers/http/product/create-product-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { createProductSchema } from "../../../../../presentation/validation/schemas/create-product-schema"
import { makeCreateProduct } from "../../../usecases/product/create-product-factory"

export const makeCreateProductController = (): CreateProductController => {
  return new CreateProductController(makeCreateProduct(), new SchemaValidator(createProductSchema))
}
