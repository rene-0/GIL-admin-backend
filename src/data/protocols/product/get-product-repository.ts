import { Product } from "../../../domain/models/entities/Product"

export interface GetProductRepository {
  getProduct: (request: GetProductRepository.Request) => Promise<GetProductRepository.Response>
}

export namespace GetProductRepository {
  export type Request = {
    productId: string
  }

  type Ingredient = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }

  export type QueryResponse = {
    id: string
    name: Product["name"]
    price: Product["price"]
    active: boolean
    ingredient: Ingredient
    createdAt: string
    updatedAt: string
  }

  export type Response =
    | {
        id: string
        name: Product["name"]
        price: Product["price"]
        active: boolean
        ingredients: Ingredient[]
        createdAt: string
        updatedAt: string
      }
    | undefined
}
