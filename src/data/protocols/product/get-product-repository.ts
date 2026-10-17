import { ProductRecord } from './product-record'

export interface GetProductRepository {
  getProduct: (request: GetProductRepository.Request) => Promise<GetProductRepository.Response>
}

export namespace GetProductRepository {
  export type Request = { productId: string }
  export type Response = ProductRecord | undefined
}
