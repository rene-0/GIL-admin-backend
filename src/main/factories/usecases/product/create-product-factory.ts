import { CreateProduct } from "../../../../data/use-cases/product/create-product"
import { ProductRepository } from "../../../../infrastructure/db/postgres/repositories/product-repository"

export const makeCreateProduct = (): CreateProduct => {
  const productRepository = new ProductRepository()
  return new CreateProduct(productRepository, productRepository)
}
