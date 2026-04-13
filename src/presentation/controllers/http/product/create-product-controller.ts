import { Request } from "express"
import { ICreateProduct } from "../../../../domain/use-cases/product/create-product"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class CreateProductController implements HttpController {
  constructor(
    private readonly createProduct: ICreateProduct,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: CreateProductController.HttpRequest): Promise<HttpResponse<CreateProductController.Response>> {
    try {
      const { name, price, ingredientIds } = request.body
      const { isValid, errors } = this.validator.validate({ name, price, ingredientIds })
      if (!isValid) {
        return badRequest(errors)
      }

      const product = await this.createProduct.createProduct({ name, price, ingredientIds })
      return ok(product.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace CreateProductController {
  export type HttpRequest = Request<any, any, Body>

  type Body = {
    name: string
    price: number
    ingredientIds: string[]
  }

  export type Response = {
    id: string
    name: string
    price: number
    createdAt: string
    updatedAt: string
  }
}
