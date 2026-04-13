export interface UpdateProductRepository {
  updateProduct: (request: UpdateProductRepository.Request) => Promise<UpdateProductRepository.Response>
}

export namespace UpdateProductRepository {
  export type Request = {
    id: string
    name?: string
    price?: number
    ingredientIds?: string[]
  }

  export type Response = {
    id: string
    name: string
    price: number
    createdAt: string
    updatedAt: string
  } | null
}
