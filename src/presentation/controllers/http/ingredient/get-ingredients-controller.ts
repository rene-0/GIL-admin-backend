import { IGetIngredients } from "../../../../domain/use-cases/ingredient/get-ingredients"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetIngredientsController implements HttpController {
  constructor(
    private readonly getIngredients: IGetIngredients,
  ) {}

  async handle(request: GetIngredientsController.HttpRequest): Promise<HttpResponse<GetIngredientsController.Response>> {
    const value = request.validated!

    const { offset, limit, name } = value

    const result = await this.getIngredients.getIngredients({ offset, limit, name })
    return ok({
      data: result.data.map((ingredient) => ingredient.toJson()),
      pagination: {
        total: result.total,
        offset,
        limit,
        pages: Math.ceil(result.total / limit),
      },
    })
  }
}

export namespace GetIngredientsController {
  export type HttpRequest = Request<any, any, any, { offset?: string; limit?: string; name?: string }>

  export type Response = {
    data: IngredientJson[]
    pagination: {
      total: number
      offset: number
      limit: number
      pages: number
    }
  }

  type IngredientJson = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}
