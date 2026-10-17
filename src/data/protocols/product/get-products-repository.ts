import { ProductRecord } from './product-record'

export interface GetProductsRepository {
  getProducts: (request: GetProductsRepository.Request) => Promise<GetProductsRepository.Response>
}

export namespace GetProductsRepository {
  export type Request = {
    offset?: number
    limit?: number
    active?: boolean
    name?: string
    ids?: string[]
  }

  export type Response = {
    data: ProductRecord[]
    total: number
    offset: number
    limit: number
  }
}
