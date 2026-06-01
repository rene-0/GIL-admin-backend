import { Request } from "express"
import { IGetIngredients } from "../../../../domain/use-cases/ingredient/get-ingredients"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class GetIngredientsController implements HttpController {
  constructor(
    private readonly getIngredients: IGetIngredients,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: GetIngredientsController.HttpRequest): Promise<HttpResponse<GetIngredientsController.Response>> {
    try {
      const { isValid, errors, value } = this.validator.validate(request.query)
      if (!isValid) {
        return badRequest(errors)
      }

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
    } catch (error) {
      return serverError(error)
    }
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
