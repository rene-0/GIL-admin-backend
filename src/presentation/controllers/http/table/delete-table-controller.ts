import { ApplicationError } from '../../../../domain/errors/application-error'
import { IDeleteTable } from '../../../../domain/use-cases/table/delete-table'
import { ok } from '../../../helpers/http-response'
import { HttpRequest as Request, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class DeleteTableController implements HttpController {
  constructor(private readonly deleteTable: IDeleteTable) {}

  async handle(request: DeleteTableController.HttpRequest): Promise<HttpResponse<DeleteTableController.Response>> {
    const { id } = request.params
    const deleted = await this.deleteTable.deleteTable({ id })
    if (!deleted) {
      throw new ApplicationError('TABLE_NOT_FOUND', 'A mesa não existe.')
    }
    return ok({ deleted: true })
  }
}

export namespace DeleteTableController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = { deleted: true }
}
