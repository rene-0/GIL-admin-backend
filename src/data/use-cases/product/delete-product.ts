import { IDeleteProduct } from "../../../domain/use-cases/product/delete-product"
import { DeleteProductRepository } from "../../protocols/product/delete-product-repository"

export class DeleteProduct implements IDeleteProduct {
  constructor(private readonly deleteProductRepository: DeleteProductRepository) {}

  async deleteProduct(request: IDeleteProduct.Request): Promise<IDeleteProduct.Response> {
    const deleted = await this.deleteProductRepository.deleteProduct(request)
    return deleted
  }
}
