import { EstablishmentTable } from '../../../domain/models/entities/EstablishmentTable'
import { IUpdateTable } from '../../../domain/use-cases/table/update-table'
import { UpdateTableRepository } from '../../protocols/table/update-table-repository'

export class UpdateTable implements IUpdateTable {
  constructor(private readonly updateTableRepository: UpdateTableRepository) {}

  async updateTable(request: IUpdateTable.Request): Promise<IUpdateTable.Response> {
    const table = await this.updateTableRepository.updateTable({ id: request.id, name: request.name, active: request.active })
    if (!table) {
      return null
    }
    return new EstablishmentTable(table.id, table.name, table.active, table.createdAt, table.updatedAt)
  }
}
