import { Request } from "express"
import { IGetOrder } from "../../../../domain/use-cases/order/get-order"
import { notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetOrderController implements HttpController {
  constructor(private readonly getOrder: IGetOrder) {}

  async handle(request: GetOrderController.HttpRequest): Promise<HttpResponse<GetOrderController.Response>> {
    try {
      const { id } = request.params

      const order = await this.getOrder.getOrder({ id })
      if (!order) {
        return notFound("Pedido não encontrado.")
      }

      return ok(order.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetOrderController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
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
