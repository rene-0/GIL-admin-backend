import { IGetTables } from '../../../../domain/use-cases/table/get-tables'
import { ok } from '../../../helpers/http-response'
import { HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetTablesController implements HttpController {
  constructor(private readonly getTables: IGetTables) {}

  async handle(): Promise<HttpResponse<GetTablesController.Response>> {
    const tables = await this.getTables.getTables()
    return ok(tables.map((table) => table.toJson()))
  }
}

export namespace GetTablesController {
  export type Response = TableJson[]

  type TableJson = {
    id: string
    name: string
    active: boolean
    createdAt: string
    updatedAt: string
  }
}
