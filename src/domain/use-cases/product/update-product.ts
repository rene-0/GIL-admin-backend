import { Product } from "../../models/entities/Product"
import { RecipeIngredient, StockProduct } from '../../stock/order-consumption'

export interface IUpdateProduct {
  updateProduct: (request: IUpdateProduct.Request) => Promise<IUpdateProduct.Response>
}

export namespace IUpdateProduct {
  export type Request = {
    id: string
    name?: string
    price?: number
    active?: boolean
    type?: StockProduct['type']
    stockItemId?: string | null
    recipe?: RecipeIngredient[]
  }

  export type Response = Product | null
}
