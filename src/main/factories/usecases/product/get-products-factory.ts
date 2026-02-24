import { GetProducts } from "../../../../data/use-cases/product/get-products"
import { ProductRepository } from "../../../../infrastructure/db/postgres/repositories/product-repository"

export const makeGetProducts = () => new GetProducts(new ProductRepository())
