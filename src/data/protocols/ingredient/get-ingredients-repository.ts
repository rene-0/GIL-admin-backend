export interface GetIngredientsRepository {
  getIngredients: (request: GetIngredientsRepository.Request) => Promise<GetIngredientsRepository.Response>
}

export namespace GetIngredientsRepository {
  export type Request = {
    offset: number
    limit: number
    name?: string
  }

  export type Ingredient = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }

  export type Response = {
    data: Ingredient[]
    total: number
    offset: number
    limit: number
  }
}
