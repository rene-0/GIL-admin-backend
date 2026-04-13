import { Request } from "express"
import { ICreateIngredient } from "../../../../domain/use-cases/ingredient/create-ingredient"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class CreateIngredientController implements HttpController {
  constructor(
    private readonly createIngredient: ICreateIngredient,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: CreateIngredientController.HttpRequest): Promise<HttpResponse<CreateIngredientController.Response>> {
    try {
      const { name } = request.body
      const { isValid, errors } = this.validator.validate({ name })
      if (!isValid) {
        return badRequest(errors)
      }

      const ingredient = await this.createIngredient.createIngredient({ name })
      return ok(ingredient.toJson())
    } catch (error) {
      return serverError(error)
    }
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
