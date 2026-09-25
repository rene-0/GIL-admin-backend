export interface UpdateProductRepository {
  updateProduct: (request: UpdateProductRepository.Request) => Promise<UpdateProductRepository.Response>
}

export namespace UpdateProductRepository {
  export type Request = {
    id: string
    name?: string
    price?: number
    active?: boolean
    ingredientIds?: string[]
  }

  export type Response = {
    id: string
    name: string
    price: number
    active: boolean
    createdAt: string
    updatedAt: string
  } | null
}
