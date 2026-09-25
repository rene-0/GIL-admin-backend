import { CreateProduct } from '../../data/use-cases/product/create-product'
import { DeleteProduct } from '../../data/use-cases/product/delete-product'
import { GetProduct } from '../../data/use-cases/product/get-product'
import { GetProducts } from '../../data/use-cases/product/get-products'
import { UpdateProduct } from '../../data/use-cases/product/update-product'
import { ProductRepository } from '../../infrastructure/db/postgres/repositories/product-repository'
import { CreateProductController } from '../../presentation/controllers/http/product/create-product-controller'
import { DeleteProductController } from '../../presentation/controllers/http/product/delete-product-controller'
import { GetProductController } from '../../presentation/controllers/http/product/get-product-controller'
import { GetProductsController } from '../../presentation/controllers/http/product/get-products-controller'
import { UpdateProductController } from '../../presentation/controllers/http/product/update-product-controller'

export const composeProductContext = () => {
  const repository = new ProductRepository()
  return {
    create: new CreateProductController(new CreateProduct(repository, repository)),
    list: new GetProductsController(new GetProducts(repository)),
    get: new GetProductController(new GetProduct(repository)),
    update: new UpdateProductController(new UpdateProduct(repository)),
    delete: new DeleteProductController(new DeleteProduct(repository)),
  }
}

