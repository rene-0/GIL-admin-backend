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

      // Todo: change response to be the same of order.json, the client should be responsible to format the data as it wants, not the controller
      return ok({
        data: result.data.map((order) => {
          const orderJson = order.toJson()
          return {
            id: orderJson.id,
            status: orderJson.status,
            admin: orderJson.admin,
            contact: orderJson.contact,
            total: orderJson.total,
            products: orderJson.orderProducts.map((orderProduct) => ({
              id: orderProduct.product.id,
              name: orderProduct.product.name,
              quantity: orderProduct.quantity,
              price: orderProduct.product.price,
              ingredients: orderProduct.product.ingredients,
              createdAt: orderProduct.createdAt,
              updatedAt: orderProduct.updatedAt,
            })),
            createdAt: orderJson.createdAt,
            updatedAt: orderJson.updatedAt,
          }
        }),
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
    data: Order[]
    pagination: Pagination
  }

  type Pagination = {
    total: number
    offset: number
    limit: number
    pages: number
  }

  type Order = {
    id: string
    status: string
    admin?: Admin
    user?: User
    contact?: Contact
    total: number
    products: Product[]
    createdAt: string
    updatedAt: string
  }

  type Product = {
    id: string
    name: string
    quantity: number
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
