import { ICreateStockMovement } from '../../../../domain/use-cases/stock/create-stock-movement'
import { ok } from '../../../helpers/http-response'
import { HttpRequest, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class CreateStockMovementController implements HttpController {
  constructor(private readonly createStockMovement: ICreateStockMovement) {}

  async handle(request: CreateStockMovementController.Request): Promise<HttpResponse<CreateStockMovementController.Response>> {
    const { stockItemId, type, quantity, reason } = request.body
    const result = await this.createStockMovement.createStockMovement({ stockItemId, type, quantity, reason, adminId: request.auth!.id })
    return ok({ stockItem: result.stockItem.toJson(), movement: result.movement.toJson() })
  }
}

export namespace CreateStockMovementController {
  export type Request = HttpRequest<any, any, Omit<ICreateStockMovement.Request, 'adminId'>>
  export type Response = {
    stockItem: ReturnType<ICreateStockMovement.Response['stockItem']['toJson']>
    movement: ReturnType<ICreateStockMovement.Response['movement']['toJson']>
  }
}
