export interface GetIngredientsRepository {
  getIngredients: () => Promise<GetIngredientsRepository.Response>
}

export namespace GetIngredientsRepository {
  export type Request = {}

  export type IngredientRow = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }

  export type Response = IngredientRow[]
}
