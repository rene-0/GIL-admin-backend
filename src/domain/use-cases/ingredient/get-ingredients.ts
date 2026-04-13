import { Ingredient } from "../../models/entities/Ingredient"

export interface IGetIngredients {
  getIngredients: () => Promise<IGetIngredients.Response>
}

export namespace IGetIngredients {
  export type Request = {}

  export type Response = Ingredient[]
}
