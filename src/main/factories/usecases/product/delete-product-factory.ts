import { DeleteProduct } from "../../../../data/use-cases/product/delete-product"
import { ProductRepository } from "../../../../infrastructure/db/postgres/repositories/product-repository"

export const makeDeleteProduct = (): DeleteProduct => {
  return new DeleteProduct(new ProductRepository())
}
