import { Request } from "express"
import { IGetIngredient } from "../../../../domain/use-cases/ingredient/get-ingredient"
import { badRequest, notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetIngredientController implements HttpController {
  constructor(private readonly getIngredient: IGetIngredient) {}

  async handle(request: GetIngredientController.HttpRequest): Promise<HttpResponse<GetIngredientController.Response>> {
    try {
      const { id } = request.params
      if (!id) {
        return badRequest([{ message: "O parâmetro 'id' é obrigatório." }])
      }

      const ingredient = await this.getIngredient.getIngredient({ id })
      if (!ingredient) {
        return notFound("Ingrediente não encontrado.")
      }

      return ok(ingredient.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetIngredientController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}
