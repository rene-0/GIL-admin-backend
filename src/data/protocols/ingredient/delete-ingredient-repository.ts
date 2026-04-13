export interface DeleteIngredientRepository {
  deleteIngredient: (request: DeleteIngredientRepository.Request) => Promise<DeleteIngredientRepository.Response>
}

export namespace DeleteIngredientRepository {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
