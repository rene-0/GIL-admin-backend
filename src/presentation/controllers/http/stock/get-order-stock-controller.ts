import { IGetOrderStock } from '../../../../domain/use-cases/stock/get-order-stock'
import { ok } from '../../../helpers/http-response'
import { HttpRequest, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetOrderStockController implements HttpController {
  constructor(private readonly getOrderStock: IGetOrderStock) {}

  async handle(request: GetOrderStockController.Request): Promise<HttpResponse<GetOrderStockController.Response>> {
    const order = await this.getOrderStock.getOrderStock({ id: request.params.id })
    return ok(order)
  }
}

export namespace GetOrderStockController {
  export type Request = HttpRequest<IGetOrderStock.Request>
  export type Response = IGetOrderStock.Response
}
