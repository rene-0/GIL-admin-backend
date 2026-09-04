import { Request } from 'express'
import { Order } from '../../../../domain/models/entities/Order'
import { IUpdateOrder } from '../../../../domain/use-cases/order/update-order'
import {
  badRequest,
  notFound,
  ok,
  serverError,
} from '../../../helpers/http-helper'
import { HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'
import { ISchemaValidator } from '../../../validation/schema-validator'

export class UpdateOrderController implements HttpController {
  constructor(
    private readonly updateOrder: IUpdateOrder,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(
    request: UpdateOrderController.HttpRequest,
  ): Promise<HttpResponse<UpdateOrderController.Response>> {
    try {
      const { id } = request.params
      const { status, products, address, paymentType, deliveryType } =
        request.body

      const { isValid, errors } = this.validator.validate({
        id,
        status,
        products,
        address,
        paymentType,
        deliveryType,
      })

      if (!isValid) {
        return badRequest(errors)
      }

      const order = await this.updateOrder.updateOrder({
        orderId: id,
        status,
        products,
        address,
        paymentType,
        deliveryType,
      })

      if (!order) {
        return notFound('Pedido não encontrado.')
      }

      return ok(order.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace UpdateOrderController {
  export type HttpRequest = Request<{ id: string }, any, Body> & {
    admin?: Admin
  }

  type Admin = {
    id: string
    name: string
    email: string
  }

  type Body = {
    status?: Order['status']
    products?: Product[]
    paymentType?: string
    address?: string | null
    deliveryType?: 'delivery' | 'takeout'
  }

  type Product = {
    id: string
    quantity: number
    ingredients: string[]
  }

  export type Response = {
    id: string
    status: string
    createdAt: string
    updatedAt: string
  }
}
