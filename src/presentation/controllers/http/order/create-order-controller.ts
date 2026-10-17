import { ApplicationError } from '../../../../domain/errors/application-error'
import { Contact } from '../../../../domain/models/entities/Contact'
import { ICanCreateOrder } from '../../../../domain/use-cases/can/can-create-order'
import { ICreateOrder } from '../../../../domain/use-cases/order/create-order'
import { OrderProductInput } from '../../../../domain/use-cases/order/order-product-input'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class CreateOrderController implements HttpController {
  constructor(
    private readonly createOrder: ICreateOrder,
    private readonly canCreateOrder: ICanCreateOrder,
  ) {}

  async handle(request: CreateOrderController.HttpRequest): Promise<HttpResponse<CreateOrderController.Response>> {
    const { products, contactId, address, paymentType, deliveryType, tableId } = request.body
    const adminId = request.auth!.id

    const canCreateOrderResult = contactId ? await this.canCreateOrder.canCreateOrder({ contactId }) : true

    if (canCreateOrderResult !== true) {
      throw new ApplicationError('ORDER_CANNOT_BE_CREATED', canCreateOrderResult.message)
    }

    const order = await this.createOrder.createOrder({
      adminId,
      products,
      contactId,
      address,
      paymentType,
      deliveryType,
      tableId,
    })

    if (!order) {
      throw new ApplicationError('ORDER_CANNOT_BE_CREATED', 'Não foi possível criar o pedido.')
    }

    return ok(order?.toJson())
  }
}

export namespace CreateOrderController {
  export type HttpRequest = Request<any, any, Body>

  type Body = {
    tableId?: string | null
    products: Product[]
    contactId?: Contact['id']
    paymentType: string
    deliveryType: 'delivery' | 'takeout' | 'dine_in'
    address: string | null
  }

  type Product = OrderProductInput

  export type Response = {
    id: string
    status: string
    createdAt: string
    updatedAt: string
    deliveryType: 'delivery' | 'takeout' | 'dine_in'
  }
}
