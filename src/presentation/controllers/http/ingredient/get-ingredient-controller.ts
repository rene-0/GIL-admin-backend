import { IGetIngredient } from "../../../../domain/use-cases/ingredient/get-ingredient"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetIngredientController implements HttpController {
  constructor(private readonly getIngredient: IGetIngredient) {}

  async handle(request: GetIngredientController.HttpRequest): Promise<HttpResponse<GetIngredientController.Response>> {
    const { id } = request.params
    const ingredient = await this.getIngredient.getIngredient({ id })
    if (!ingredient) {
      throw new ApplicationError('INGREDIENT_NOT_FOUND', 'The ingredient does not exist.')
    }

    return ok(ingredient.toJson())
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
