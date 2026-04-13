import { Request } from "express"
import { IUpdateIngredient } from "../../../../domain/use-cases/ingredient/update-ingredient"
import { badRequest, notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class UpdateIngredientController implements HttpController {
  constructor(
    private readonly updateIngredient: IUpdateIngredient,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: UpdateIngredientController.HttpRequest): Promise<HttpResponse<UpdateIngredientController.Response>> {
    try {
      const { id } = request.params
      const { name } = request.body
      if (!id) {
        return badRequest([{ message: "O parâmetro 'id' é obrigatório." }])
      }

      const { isValid, errors } = this.validator.validate({ name })
      if (!isValid) {
        return badRequest(errors)
      }

      const ingredient = await this.updateIngredient.updateIngredient({ id, name })
      if (!ingredient) {
        return notFound("Ingrediente não encontrado.")
      }

      return ok(ingredient.toJson())
    } catch (error) {
      return serverError(error)
    }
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
