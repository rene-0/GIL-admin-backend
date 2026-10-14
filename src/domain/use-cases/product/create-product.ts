import { Product } from "../../models/entities/Product"
import { RecipeIngredient, StockProduct } from '../../stock/order-consumption'

export interface ICreateProduct {
  createProduct: (request: ICreateProduct.Request) => Promise<ICreateProduct.Response>
}

export namespace ICreateProduct {
  export type Request = {
    name: string
    price: number
    active?: boolean
    type: StockProduct['type']
    stockItemId?: string | null
    recipe?: RecipeIngredient[]
  }

  export type Response = Product
}
