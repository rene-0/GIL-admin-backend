import { Request } from "express"
import { IUpdateProduct } from "../../../../domain/use-cases/product/update-product"
import { badRequest, notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class UpdateProductController implements HttpController {
  constructor(
    private readonly updateProduct: IUpdateProduct,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: UpdateProductController.HttpRequest): Promise<HttpResponse<UpdateProductController.Response>> {
    try {
      const { id } = request.params
      const { name, price, ingredientIds } = request.body

      const { isValid, errors } = this.validator.validate({ id, name, price, ingredientIds })
      if (!isValid) {
        return badRequest(errors)
      }

      const product = await this.updateProduct.updateProduct({ id, name, price, ingredientIds })
      if (!product) {
        return notFound("Produto não encontrado.")
      }

      return ok(product.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace UpdateProductController {
  export type HttpRequest = Request<{ id: string }, any, Body>

  type Body = {
    name?: string
    price?: number
    ingredientIds?: string[]
  }

  export type Response = {
    id: string
    name: string
    price: number
    ingredients: Ingredient[]
    createdAt: string
    updatedAt: string
  }

  type Ingredient = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}
