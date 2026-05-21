import { Request } from "express"
import { Contact } from "../../../../domain/models/entities/Contact"
import { ICanCreateOrder } from "../../../../domain/use-cases/can/can-create-order"
import { ICreateOrder } from "../../../../domain/use-cases/order/create-order"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class CreateOrderController implements HttpController {
  constructor(
    private readonly createOrder: ICreateOrder,
    private readonly validator: ISchemaValidator,
    private readonly canCreateOrder: ICanCreateOrder,
  ) {}

  async handle(request: CreateOrderController.HttpRequest): Promise<HttpResponse<CreateOrderController.Response>> {
    try {
      const { products, contactId } = request.body
      const adminId = request.admin!.id

      const { isValid, errors } = this.validator.validate({ products, contactId })
      if (!isValid) {
        return badRequest(errors)
      }

      const canCreateOrderResult = await this.canCreateOrder.canCreateOrder({ contactId })

      if (canCreateOrderResult !== true) {
        return badRequest(canCreateOrderResult.message)
      }

      const order = await this.createOrder.createOrder({ adminId, products, contactId })

      if (!order) {
        return badRequest("Failed to create order")
      }

      return ok(order?.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace CreateOrderController {
  export type HttpRequest = Request<any, any, Body> & { admin?: Admin }

  type Admin = {
    id: string
    name: string
    email: string
  }

  type Body = {
    products: Product[]
    contactId: Contact["id"]
  }

  type Product = {
    id: string
    quantity: number
    ingredients: string[]
  }

  export type Response = {
    id: string
    // userId: string
    status: string
    createdAt: string
    updatedAt: string
  }
}
