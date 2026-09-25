import { ApplicationError } from '../../../../domain/errors/application-error'
import { IDeleteOrder } from '../../../../domain/use-cases/order/delete-order'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class DeleteOrderController implements HttpController {
  constructor(private readonly deleteOrder: IDeleteOrder) {}

  async handle(request: DeleteOrderController.HttpRequest): Promise<HttpResponse<DeleteOrderController.Response>> {
    const { id } = request.params

    const deleted = await this.deleteOrder.deleteOrder({ id })
    if (!deleted) {
      throw new ApplicationError('ORDER_NOT_FOUND', 'The order does not exist.')
    }

    return ok({ deleted: true })
  }
}

export namespace DeleteOrderController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
    deleted: true
  }
}
