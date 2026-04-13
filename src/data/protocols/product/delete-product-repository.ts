export interface DeleteProductRepository {
  deleteProduct: (request: DeleteProductRepository.Request) => Promise<DeleteProductRepository.Response>
}

export namespace DeleteProductRepository {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
