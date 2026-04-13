import { UpdateProduct } from "../../../../data/use-cases/product/update-product"
import { ProductRepository } from "../../../../infrastructure/db/postgres/repositories/product-repository"

export const makeUpdateProduct = (): UpdateProduct => {
  return new UpdateProduct(new ProductRepository())
}
