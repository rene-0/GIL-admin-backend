export interface CreateProductRepository {
  createProduct: (request: CreateProductRepository.Request) => Promise<CreateProductRepository.Response>
}

export namespace CreateProductRepository {
  export type Request = {
    name: string
    price: number
    ingredientIds: string[]
  }

  export type Response = {
    id: string
    name: string
    price: number
    createdAt: string
    updatedAt: string
  }

  export type ProductQueryResponse = {
    id: string
    name: string
    price: number
    createdAt: string
    updatedAt: string
  }
}
