import { ApplicationError } from '../../../../domain/errors/application-error'
import { IUpdateTable } from '../../../../domain/use-cases/table/update-table'
import { ok } from '../../../helpers/http-response'
import { HttpRequest as Request, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class UpdateTableController implements HttpController {
  constructor(private readonly updateTable: IUpdateTable) {}

  async handle(request: UpdateTableController.HttpRequest): Promise<HttpResponse<UpdateTableController.Response>> {
    const { id } = request.params
    const { name, active } = request.body
    const table = await this.updateTable.updateTable({ id, name, active })
    if (!table) {
      throw new ApplicationError('TABLE_NOT_FOUND', 'A mesa não existe.')
    }
    return ok(table.toJson())
  }
}

export namespace UpdateTableController {
  export type HttpRequest = Request<{ id: string }, unknown, Body>

  type Body = {
    name?: string
    active?: boolean
  }

  export type Response = {
    id: string
    name: string
    active: boolean
    createdAt: string
    updatedAt: string
  }
}
