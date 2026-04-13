import { Request } from "express"
import { IGetIngredients } from "../../../../domain/use-cases/ingredient/get-ingredients"
import { ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetIngredientsController implements HttpController {
  constructor(private readonly getIngredients: IGetIngredients) {}

  async handle(_request: Request): Promise<HttpResponse<GetIngredientsController.Response>> {
    try {
      const ingredients = await this.getIngredients.getIngredients()
      return ok(ingredients.map((ingredient) => ingredient.toJson()))
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetIngredientsController {
  export type Response = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }[]
}
