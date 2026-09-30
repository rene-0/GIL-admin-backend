import { EstablishmentTable } from '../../../domain/models/entities/EstablishmentTable'
import { IGetTables } from '../../../domain/use-cases/table/get-tables'
import { GetTablesRepository } from '../../protocols/table/get-tables-repository'

export class GetTables implements IGetTables {
  constructor(private readonly getTablesRepository: GetTablesRepository) {}

  async getTables(): Promise<IGetTables.Response> {
    const tables = await this.getTablesRepository.getTables()
    return tables.map((table) => new EstablishmentTable(table.id, table.name, table.active, table.createdAt, table.updatedAt))
  }
}
