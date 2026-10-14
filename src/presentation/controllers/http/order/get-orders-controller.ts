import { Order } from '../../../../domain/models/entities/Order'
import { IGetOrders } from '../../../../domain/use-cases/order/get-orders'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetOrdersController implements HttpController {
  constructor(private readonly getOrders: IGetOrders) {}

  async handle(request: GetOrdersController.HttpRequest): Promise<HttpResponse<GetOrdersController.Response>> {
    const value = request.validated!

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
  }
}

export namespace GetOrdersController {
  export type HttpRequest = Request<any, any, any, Query>

  type Query = {
    offset?: string
    limit?: string
  }

  export type Response = {
    data: Array<ReturnType<Order['toJson']>>
    pagination: {
      total: number
      offset: number
      limit: number
      pages: number
    }
  }
}
