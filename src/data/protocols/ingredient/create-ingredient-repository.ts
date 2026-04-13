export interface CreateIngredientRepository {
  createIngredient: (request: CreateIngredientRepository.Request) => Promise<CreateIngredientRepository.Response>
}

export namespace CreateIngredientRepository {
  export type Request = {
    name: string
  }

  export type Response = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}
