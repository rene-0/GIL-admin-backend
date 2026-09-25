import { ICreateIngredient } from "../../../../domain/use-cases/ingredient/create-ingredient"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class CreateIngredientController implements HttpController {
  constructor(
    private readonly createIngredient: ICreateIngredient,
  ) {}

  async handle(request: CreateIngredientController.HttpRequest): Promise<HttpResponse<CreateIngredientController.Response>> {
    const { name } = request.body

    const ingredient = await this.createIngredient.createIngredient({ name })
    return ok(ingredient.toJson())
  }
}

export namespace CreateIngredientController {
  export type HttpRequest = Request<any, any, Body>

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
