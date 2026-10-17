import { ICreateStockItem } from '../../../../domain/use-cases/stock/create-stock-item'
import { ok } from '../../../helpers/http-response'
import { HttpRequest, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class CreateStockItemController implements HttpController {
  constructor(private readonly createStockItem: ICreateStockItem) {}

  async handle(request: CreateStockItemController.Request): Promise<HttpResponse<CreateStockItemController.Response>> {
    const { name, unit } = request.body
    const item = await this.createStockItem.createStockItem({ name, unit })
    return ok(item.toJson())
  }
}

export namespace CreateStockItemController {
  export type Request = HttpRequest<any, any, ICreateStockItem.Request>
  export type Response = ReturnType<ICreateStockItem.Response['toJson']>
}
