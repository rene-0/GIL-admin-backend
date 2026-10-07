import { IGetProducts } from '../../../domain/use-cases/product/get-products'
import { GetProductsRepository } from '../../protocols/product/get-products-repository'
import { mapProduct } from './product-mapper'

export class GetProducts implements IGetProducts {
  constructor(private readonly productRepository: GetProductsRepository) {}

  async getProducts(request: IGetProducts.Request): Promise<IGetProducts.Response> {
    const result = await this.productRepository.getProducts(request)
    return { ...result, data: result.data.map(mapProduct) }
  }
}
