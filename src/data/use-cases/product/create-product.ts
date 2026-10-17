import { calculateConsumption } from '../../../domain/stock/order-consumption'
import { ICreateProduct } from '../../../domain/use-cases/product/create-product'
import { CreateProductRepository } from '../../protocols/product/create-product-repository'
import { mapProduct } from './product-mapper'

export class CreateProduct implements ICreateProduct {
  constructor(private readonly productRepository: CreateProductRepository) {}

  async createProduct(request: ICreateProduct.Request): Promise<ICreateProduct.Response> {
    calculateConsumption({ ...request, stockItemId: request.stockItemId ?? null, recipe: request.recipe ?? [] }, 1)
    return mapProduct(await this.productRepository.createProduct(request))
  }
}
