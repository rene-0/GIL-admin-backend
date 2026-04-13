import { Ingredient } from "../../models/entities/Ingredient"

export interface IUpdateIngredient {
  updateIngredient: (request: IUpdateIngredient.Request) => Promise<IUpdateIngredient.Response>
}

export namespace IUpdateIngredient {
  export type Request = {
    id: string
    name: string
  }

  export type Response = Ingredient | null
}
