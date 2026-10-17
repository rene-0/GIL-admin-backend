import { IGetProduct } from '../../../domain/use-cases/product/get-product'
import { GetProductRepository } from '../../protocols/product/get-product-repository'
import { mapProduct } from './product-mapper'

export class GetProduct implements IGetProduct {
  constructor(private readonly productRepository: GetProductRepository) {}

  async getProduct(request: IGetProduct.Request): Promise<IGetProduct.Response> {
    const product = await this.productRepository.getProduct({ productId: request.id })
    return product ? mapProduct(product) : null
  }
}
