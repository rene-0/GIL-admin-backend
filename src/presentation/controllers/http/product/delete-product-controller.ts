import { Request } from "express"
import { IDeleteProduct } from "../../../../domain/use-cases/product/delete-product"
import { badRequest, notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class DeleteProductController implements HttpController {
  constructor(
    private readonly deleteProduct: IDeleteProduct,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: DeleteProductController.HttpRequest): Promise<HttpResponse<DeleteProductController.Response>> {
    try {
      const { id } = request.params

      const { isValid, errors } = this.validator.validate(request.params)
      if (!isValid) {
        return badRequest(errors)
      }

      const deleted = await this.deleteProduct.deleteProduct({ id })
      if (!deleted) {
        return notFound("Produto não encontrado.")
      }

      return ok({ deleted: true })
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace DeleteProductController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
    deleted: true
  }
}
