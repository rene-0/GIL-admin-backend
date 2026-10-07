import { ICreateProduct } from '../../../domain/use-cases/product/create-product'
import { ProductRecord } from './product-record'

export interface CreateProductRepository {
  createProduct: (request: CreateProductRepository.Request) => Promise<CreateProductRepository.Response>
}

export namespace CreateProductRepository {
  export type Request = ICreateProduct.Request
  export type Response = ProductRecord
}
