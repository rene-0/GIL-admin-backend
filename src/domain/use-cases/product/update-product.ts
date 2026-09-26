import { Product } from "../../models/entities/Product"

export interface IUpdateProduct {
  updateProduct: (request: IUpdateProduct.Request) => Promise<IUpdateProduct.Response>
}

export namespace IUpdateProduct {
  export type Request = {
    id: string
    name?: string
    price?: number
    active?: boolean
    ingredientIds?: string[]
  }

  export type Response = Product | null
}
