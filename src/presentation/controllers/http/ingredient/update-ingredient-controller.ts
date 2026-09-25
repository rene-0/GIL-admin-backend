import { IUpdateIngredient } from "../../../../domain/use-cases/ingredient/update-ingredient"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class UpdateIngredientController implements HttpController {
  constructor(
    private readonly updateIngredient: IUpdateIngredient,
  ) {}

  async handle(request: UpdateIngredientController.HttpRequest): Promise<HttpResponse<UpdateIngredientController.Response>> {
    const { id } = request.params
    const { name } = request.body

    const ingredient = await this.updateIngredient.updateIngredient({ id, name })
    if (!ingredient) {
      throw new ApplicationError('INGREDIENT_NOT_FOUND', 'The ingredient does not exist.')
    }

    return ok(ingredient.toJson())
  }
}

export namespace UpdateIngredientController {
  export type HttpRequest = Request<{ id: string }, any, Body>

  type Body = {
    name: string
  }

  export type Response = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}
