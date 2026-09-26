import { Product } from "../../models/entities/Product"

export interface ICreateProduct {
  createProduct: (request: ICreateProduct.Request) => Promise<ICreateProduct.Response>
}

export namespace ICreateProduct {
  export type Request = {
    name: string
    price: number
    active?: boolean
    ingredientIds: string[]
  }

  export type Response = Product
}
