import { Request } from "express"
import { IGetOrders } from "../../../../domain/use-cases/order/get-orders"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class GetOrdersController implements HttpController {
  constructor(
    private readonly getOrders: IGetOrders,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: GetOrdersController.HttpRequest): Promise<HttpResponse<GetOrdersController.Response>> {
    try {
      const { isValid, errors, value } = this.validator.validate(request.query)
      if (!isValid) {
        return badRequest(errors)
      }

      const { offset, limit } = value
      const result = await this.getOrders.getOrders({ offset, limit })

      return ok({
        data: result.data.map((order) => order.toJson()),
        pagination: {
          total: result.total,
          offset: result.offset ?? 0,
          limit: result.limit ?? 0,
          pages: Math.ceil(result.total / (result.limit ?? 1)),
        },
      })
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetOrdersController {
  export type HttpRequest = Request<any, any, any, { offset?: number; limit?: number }>

  export type Response = {
    data: OrderJson[]
    pagination: Pagination
  }

  type Pagination = {
    total: number
    offset: number
    limit: number
    pages: number
  }

  type OrderJson = {
    id: string
    status: string
    admin?: Admin
    user?: User
    contact?: Contact
    total: number
    orderProducts: OrderProducts[]
    createdAt: string
    updatedAt: string
  }

  type OrderProducts = {
    id: string
    orderId: string
    product: Product
    quantity: number
    paidPrice: number
    createdAt: string
    updatedAt: string
  }

  type Product = {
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

  type Admin = {
    name: string
    email: string
    createdAt: string
    updatedAt: string
  }

  type User = {
    id: string
    name: string
    email: string
    phoneNumber: string
    createdAt: string
    updatedAt: string
  }

  type Contact = {
    id: string
    name: string
    phoneNumber: string
    createdAt: string
    updatedAt: string
  }
}
