import { ForeignKeyConstraintError, QueryTypes, UniqueConstraintError } from 'sequelize'
import { GetTableRepository } from '../../../../data/protocols/table/get-table-repository'
import { CreateTableRepository } from '../../../../data/protocols/table/create-table-repository'
import { GetTablesRepository } from '../../../../data/protocols/table/get-tables-repository'
import { UpdateTableRepository } from '../../../../data/protocols/table/update-table-repository'
import { DeleteTableRepository } from '../../../../data/protocols/table/delete-table-repository'
import { ApplicationError } from '../../../../domain/errors/application-error'
import { SequelizeHelper } from '../helpers/sequelize-helper'

export class TableRepository implements GetTableRepository, CreateTableRepository, GetTablesRepository, UpdateTableRepository, DeleteTableRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async getTable(request: GetTableRepository.Request): Promise<GetTableRepository.Response> {
    const [table] = await this.sequelize.query<NonNullable<GetTableRepository.Response>>(
      'SELECT id, name, active, "createdAt", "updatedAt" FROM "EstablishmentTables" WHERE id = :id',
      { replacements: { id: request.id }, type: QueryTypes.SELECT },
    )
    return table ?? null
  }

  async getTables(): Promise<GetTablesRepository.Response> {
    return this.sequelize.query<GetTablesRepository.Table>('SELECT * FROM "EstablishmentTables" ORDER BY active DESC, name, id', { type: QueryTypes.SELECT })
  }

  async createTable(request: CreateTableRepository.Request): Promise<CreateTableRepository.Response> {
    try {
      const [table] = await this.sequelize.query<CreateTableRepository.Response>('INSERT INTO "EstablishmentTables" (name) VALUES (:name) RETURNING *', {
        replacements: request,
        type: QueryTypes.SELECT,
      })
      return table
    } catch (error) {
      if (error instanceof UniqueConstraintError) throw new ApplicationError('TABLE_NAME_ALREADY_EXISTS', 'Já existe uma mesa com esse nome.')
      throw error
    }
  }

  async updateTable(request: UpdateTableRepository.Request): Promise<UpdateTableRepository.Response> {
    try {
      const [table] = await this.sequelize.query<NonNullable<UpdateTableRepository.Response>>(
        `UPDATE "EstablishmentTables" SET name = COALESCE(:name, name), active = COALESCE(:active, active), "updatedAt" = NOW() WHERE id = :id RETURNING *`,
        { replacements: { id: request.id, name: request.name ?? null, active: request.active ?? null }, type: QueryTypes.SELECT },
      )
      return table ?? null
    } catch (error) {
      if (error instanceof UniqueConstraintError) throw new ApplicationError('TABLE_NAME_ALREADY_EXISTS', 'Já existe uma mesa com esse nome.')
      throw error
    }
  }

  async deleteTable(request: DeleteTableRepository.Request): Promise<DeleteTableRepository.Response> {
    try {
      const rows = await this.sequelize.query<{ id: string }>('DELETE FROM "EstablishmentTables" WHERE id = :id RETURNING id', {
        replacements: { id: request.id },
        type: QueryTypes.SELECT,
      })
      return rows.length > 0
    } catch (error) {
      if (error instanceof ForeignKeyConstraintError)
        throw new ApplicationError('TABLE_IN_USE', 'Esta mesa possui pedidos vinculados. Desative-a para preservar o histórico.')
      throw error
    }
  }
}
