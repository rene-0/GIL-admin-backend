import { Ingredient } from "../../models/entities/Ingredient"

export interface IGetIngredient {
  getIngredient: (request: IGetIngredient.Request) => Promise<IGetIngredient.Response>
}

export namespace IGetIngredient {
  export type Request = {
    id: string
  }

  export type Response = Ingredient | null
}
