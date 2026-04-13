import { Ingredient } from "../../models/entities/Ingredient"

export interface ICreateIngredient {
  createIngredient: (request: ICreateIngredient.Request) => Promise<ICreateIngredient.Response>
}

export namespace ICreateIngredient {
  export type Request = {
    name: string
  }

  export type Response = Ingredient
}
