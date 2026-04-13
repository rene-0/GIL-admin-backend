export interface UpdateIngredientRepository {
  updateIngredient: (request: UpdateIngredientRepository.Request) => Promise<UpdateIngredientRepository.Response>
}

export namespace UpdateIngredientRepository {
  export type Request = {
    id: string
    name: string
  }

  export type Response = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  } | null
}
