import { ApplicationError } from '../../../domain/errors/application-error'
import { IUpdateProduct } from '../../../domain/use-cases/product/update-product'
import { UpdateProductRepository } from '../../protocols/product/update-product-repository'
import { mapProduct } from './product-mapper'

export class UpdateProduct implements IUpdateProduct {
  constructor(private readonly productRepository: UpdateProductRepository) {}

  async updateProduct(request: IUpdateProduct.Request): Promise<IUpdateProduct.Response> {
    const product = await this.productRepository.updateProduct(request)
    if (!product) {
      throw new ApplicationError('PRODUCT_NOT_FOUND', 'O produto que seria atualizado não existe.')
    }
    return mapProduct(product)
  }
}
