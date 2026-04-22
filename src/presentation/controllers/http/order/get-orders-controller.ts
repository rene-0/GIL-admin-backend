import { IGetOrders } from "../../../../domain/use-cases/order/get-orders"
import { ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetOrdersController implements HttpController {
  constructor(private readonly getOrders: IGetOrders) {}

  async handle(): Promise<HttpResponse<GetOrdersController.Response>> {
    try {
      const orders = await this.getOrders.getOrders()

      return ok(
        orders.map((order) => {
          const orderJson = order.toJson()
          return {
            id: orderJson.id,
            status: orderJson.status,
            admin: orderJson.admin,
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
      )
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetOrdersController {
  export type Response = Order[]

  type Order = {
    id: string
    status: string
    admin?: Admin
    user?: User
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
}
