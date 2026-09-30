import { ICreateTable } from '../../../../domain/use-cases/table/create-table'
import { ok } from '../../../helpers/http-response'
import { HttpRequest as Request, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class CreateTableController implements HttpController {
  constructor(private readonly createTable: ICreateTable) {}

  async handle(request: CreateTableController.HttpRequest): Promise<HttpResponse<CreateTableController.Response>> {
    const { name } = request.body
    const table = await this.createTable.createTable({ name })
    return ok(table.toJson())
  }
}

export namespace CreateTableController {
  export type HttpRequest = Request<Record<string, string>, unknown, Body>

  type Body = {
    name: string
  }

  export type Response = {
    id: string
    name: string
    active: boolean
    createdAt: string
    updatedAt: string
  }
}
