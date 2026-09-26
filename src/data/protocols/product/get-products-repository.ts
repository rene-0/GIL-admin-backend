import { Product } from "../../../domain/models/entities/Product"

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

  export type QueryResponse = {
    id: string
    name: string
    price: number
    active: boolean
    ingredient: Ingredient
    createdAt: string
    updatedAt: string
  }

  type ProductResponse = {
    id: string
    name: Product["name"]
    price: Product["price"]
    active: boolean
    ingredients: Ingredient[]
    createdAt: string
    updatedAt: string
  }

  type Ingredient = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }

  export type Response = {
    data: ProductResponse[]
    total: number
    offset: number | undefined
    limit: number | undefined
  }
}
