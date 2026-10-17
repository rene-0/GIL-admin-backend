import { IGetStockMovements } from '../../../../domain/use-cases/stock/get-stock-movements'
import { ok } from '../../../helpers/http-response'
import { HttpRequest, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetStockMovementsController implements HttpController {
  constructor(private readonly getStockMovements: IGetStockMovements) {}

  async handle(request: GetStockMovementsController.Request): Promise<HttpResponse<GetStockMovementsController.Response>> {
    const { stockItemId, adminId, offset, limit } = request.query
    const result = await this.getStockMovements.getStockMovements({ stockItemId, adminId, offset, limit })
    return ok({
      data: result.data.map((movement) => movement.toJson()),
      pagination: {
        total: result.total,
        offset: result.offset,
        limit: result.limit,
        pages: Math.ceil(result.total / result.limit),
      },
    })
  }
}

export namespace GetStockMovementsController {
  export type Request = HttpRequest<any, any, any, IGetStockMovements.Request>
  export type Response = {
    data: Array<ReturnType<IGetStockMovements.Response['data'][number]['toJson']>>
    pagination: {
      total: number
      offset: number
      limit: number
      pages: number
    }
  }
}
