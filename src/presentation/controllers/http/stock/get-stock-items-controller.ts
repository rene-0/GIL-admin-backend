import { IGetStockItems } from '../../../../domain/use-cases/stock/get-stock-items'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetStockItemsController implements HttpController {
  constructor(private readonly getStockItems: IGetStockItems) {}

  async handle(request: GetStockItemsController.HttpRequest): Promise<HttpResponse<GetStockItemsController.Response>> {
    const { offset, limit, name } = request.query
    const result = await this.getStockItems.getStockItems({ offset, limit, name })
    return ok({
      data: result.data.map((item) => item.toJson()),
      pagination: {
        total: result.total,
        offset: result.offset,
        limit: result.limit,
        pages: Math.ceil(result.total / result.limit),
      },
    })
  }
}

export namespace GetStockItemsController {
  export type HttpRequest = Request<any, any, any, IGetStockItems.Request>
  export type Response = {
    data: Array<ReturnType<IGetStockItems.Response['data'][number]['toJson']>>
    pagination: {
      total: number
      offset: number
      limit: number
      pages: number
    }
  }
}
