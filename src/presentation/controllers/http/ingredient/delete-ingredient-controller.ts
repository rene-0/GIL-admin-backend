import { Request } from "express"
import { IDeleteIngredient } from "../../../../domain/use-cases/ingredient/delete-ingredient"
import { badRequest, notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class DeleteIngredientController implements HttpController {
  constructor(private readonly deleteIngredient: IDeleteIngredient) {}

  async handle(request: DeleteIngredientController.HttpRequest): Promise<HttpResponse<DeleteIngredientController.Response>> {
    try {
      const { id } = request.params
      if (!id) {
        return badRequest([{ message: "O parâmetro 'id' é obrigatório." }])
      }

      const deleted = await this.deleteIngredient.deleteIngredient({ id })
      if (!deleted) {
        return notFound("Ingrediente não encontrado.")
      }

      return ok({ deleted: true })
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace DeleteIngredientController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
    deleted: true
  }
}
