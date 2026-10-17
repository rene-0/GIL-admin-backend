import { ApplicationError } from '../../../../domain/errors/application-error'
import { Order } from '../../../../domain/models/entities/Order'
import { OrderProductInput } from '../../../../domain/use-cases/order/order-product-input'
import { IUpdateOrder } from '../../../../domain/use-cases/order/update-order'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class UpdateOrderController implements HttpController {
  constructor(private readonly updateOrder: IUpdateOrder) {}

  async handle(request: UpdateOrderController.HttpRequest): Promise<HttpResponse<UpdateOrderController.Response>> {
    const { id } = request.params
    const { status, returnToStock, contactId, products, address, paymentType, deliveryType, tableId } = request.body

    const order = await this.updateOrder.updateOrder({
      orderId: id,
      adminId: request.auth!.id,
      status,
      returnToStock,
      contactId,
      products,
      address,
      paymentType,
      deliveryType,
      tableId,
    })

    if (!order) {
      throw new ApplicationError('ORDER_NOT_FOUND', 'O pedido não existe.')
    }

    return ok(order.toJson())
  }
}

export namespace UpdateOrderController {
  export type HttpRequest = Request<{ id: string }, any, Body>

  type Body = {
    tableId?: string | null
    status?: Order['status']
    returnToStock?: boolean
    contactId?: string
    products?: Product[]
    paymentType?: string
    address?: string | null
    deliveryType?: 'delivery' | 'takeout' | 'dine_in'
  }

  type Product = OrderProductInput

  export type Response = {
    id: string
    status: string
    createdAt: string
    updatedAt: string
  }
}
