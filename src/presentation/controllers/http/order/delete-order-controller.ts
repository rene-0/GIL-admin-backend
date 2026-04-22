import { Request } from "express"
import { IDeleteOrder } from "../../../../domain/use-cases/order/delete-order"
import { badRequest, notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class DeleteOrderController implements HttpController {
  constructor(
    private readonly deleteOrder: IDeleteOrder,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: DeleteOrderController.HttpRequest): Promise<HttpResponse<DeleteOrderController.Response>> {
    try {
      const { id } = request.params

      const { isValid, errors } = this.validator.validate(request.params)
      if (!isValid) {
        return badRequest(errors)
      }

      const deleted = await this.deleteOrder.deleteOrder({ id })
      if (!deleted) {
        return notFound("Pedido não encontrado.")
      }

      return ok({ deleted: true })
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace DeleteOrderController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
    deleted: true
  }
}
