import { Order } from '../../../../domain/models/entities/Order'
import { IGetOrder } from "../../../../domain/use-cases/order/get-order"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetOrderController implements HttpController {
  constructor(private readonly getOrder: IGetOrder) {}

  async handle(request: GetOrderController.HttpRequest): Promise<HttpResponse<GetOrderController.Response>> {
    const { id } = request.params

    const order = await this.getOrder.getOrder({ id })
    if (!order) {
      throw new ApplicationError('ORDER_NOT_FOUND', 'O pedido não existe.')
    }

    return ok(order.toJson())
  }
}

export namespace GetOrderController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = ReturnType<Order['toJson']>
}
