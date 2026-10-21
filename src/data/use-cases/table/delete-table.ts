import { IDeleteTable } from '../../../domain/use-cases/table/delete-table'
import { DeleteTableRepository } from '../../protocols/table/delete-table-repository'

export class DeleteTable implements IDeleteTable {
  constructor(private readonly deleteTableRepository: DeleteTableRepository) {}

  async deleteTable(request: IDeleteTable.Request): Promise<IDeleteTable.Response> {
    return this.deleteTableRepository.deleteTable({ id: request.id })
  }
}
