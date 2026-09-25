import { IDeleteIngredient } from "../../../../domain/use-cases/ingredient/delete-ingredient"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class DeleteIngredientController implements HttpController {
  constructor(private readonly deleteIngredient: IDeleteIngredient) {}

  async handle(request: DeleteIngredientController.HttpRequest): Promise<HttpResponse<DeleteIngredientController.Response>> {
    const { id } = request.params
    const deleted = await this.deleteIngredient.deleteIngredient({ id })
    if (!deleted) {
      throw new ApplicationError('INGREDIENT_NOT_FOUND', 'The ingredient does not exist.')
    }

    return ok({ deleted: true })
  }
}

export namespace DeleteIngredientController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
    deleted: true
  }
}
