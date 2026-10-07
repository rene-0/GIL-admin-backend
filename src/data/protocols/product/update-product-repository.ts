import { IUpdateProduct } from '../../../domain/use-cases/product/update-product'
import { ProductRecord } from './product-record'

export interface UpdateProductRepository {
  updateProduct: (request: UpdateProductRepository.Request) => Promise<UpdateProductRepository.Response>
}

export namespace UpdateProductRepository {
  export type Request = IUpdateProduct.Request
  export type Response = ProductRecord | null
}
