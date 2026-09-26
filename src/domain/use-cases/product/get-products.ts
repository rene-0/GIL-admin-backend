import { Product } from "../../models/entities/Product"

export interface IGetProducts {
  getProducts: (request: IGetProducts.Request) => Promise<IGetProducts.Response>
}

export namespace IGetProducts {
  export type Request = {
    offset: number
    limit: number
    active?: boolean
    name?: string
    ids?: string[]
  }

  export type Response = {
    data: Product[]
    total: number
    offset: number
    limit: number
  }
}
