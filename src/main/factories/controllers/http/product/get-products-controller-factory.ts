import { GetProductsController } from "../../../../../presentation/controllers/http/product/get-products-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { getProductsSchema } from "../../../../../presentation/validation/schemas/get-products-schema"
import { makeGetProducts } from "../../../usecases/product/get-products-factory"

export const makeGetProductsController = () => {
  return new GetProductsController(makeGetProducts(), new SchemaValidator(getProductsSchema))
}
