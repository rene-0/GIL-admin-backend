import { GetProduct } from "../../../../data/use-cases/product/get-product"
import { ProductRepository } from "../../../../infrastructure/db/postgres/repositories/product-repository"

export const makeGetProduct = () => new GetProduct(new ProductRepository())
