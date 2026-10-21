import { EstablishmentTable } from '../../../domain/models/entities/EstablishmentTable'
import { ICreateTable } from '../../../domain/use-cases/table/create-table'
import { CreateTableRepository } from '../../protocols/table/create-table-repository'

export class CreateTable implements ICreateTable {
  constructor(private readonly createTableRepository: CreateTableRepository) {}

  async createTable(request: ICreateTable.Request): Promise<ICreateTable.Response> {
    const table = await this.createTableRepository.createTable({ name: request.name })
    return new EstablishmentTable(table.id, table.name, table.active, table.createdAt, table.updatedAt)
  }
}
