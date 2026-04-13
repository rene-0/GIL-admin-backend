export interface GetIngredientRepository {
  getIngredient: (request: GetIngredientRepository.Request) => Promise<GetIngredientRepository.Response>
}

export namespace GetIngredientRepository {
  export type Request = {
    id: string
  }

  export type Response = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  } | null
}
