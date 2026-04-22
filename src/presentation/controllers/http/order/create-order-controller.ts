import { Request } from "express"
import { ICreateOrder } from "../../../../domain/use-cases/order/create-order"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class CreateOrderController implements HttpController {
  constructor(
    private readonly createOrder: ICreateOrder,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: CreateOrderController.HttpRequest): Promise<HttpResponse<CreateOrderController.Response>> {
    try {
      const { products } = request.body
      const adminId = request.admin!.id

      const { isValid, errors } = this.validator.validate({ products })
      if (!isValid) {
        return badRequest(errors)
      }

      const order = await this.createOrder.createOrder({ adminId, products })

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
