import { Ingredient } from "../../models/entities/Ingredient"

export interface IGetIngredients {
  getIngredients: (request: IGetIngredients.Request) => Promise<IGetIngredients.Response>
}

export namespace IGetIngredients {
  export type Request = {
    offset: number
    limit: number
  }

  export type Response = {
    data: Ingredient[]
    total: number
    offset: number
    limit: number
  }
}
