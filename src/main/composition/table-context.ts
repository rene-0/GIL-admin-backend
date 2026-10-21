import { CreateTable } from '../../data/use-cases/table/create-table'
import { GetTables } from '../../data/use-cases/table/get-tables'
import { UpdateTable } from '../../data/use-cases/table/update-table'
import { DeleteTable } from '../../data/use-cases/table/delete-table'
import { TableRepository } from '../../infrastructure/db/postgres/repositories/table-repository'
import { CreateTableController } from '../../presentation/controllers/http/table/create-table-controller'
import { GetTablesController } from '../../presentation/controllers/http/table/get-tables-controller'
import { UpdateTableController } from '../../presentation/controllers/http/table/update-table-controller'
import { DeleteTableController } from '../../presentation/controllers/http/table/delete-table-controller'

export const composeTableContext = () => {
  const repository = new TableRepository()
  return {
    create: new CreateTableController(new CreateTable(repository)),
    list: new GetTablesController(new GetTables(repository)),
    update: new UpdateTableController(new UpdateTable(repository)),
    delete: new DeleteTableController(new DeleteTable(repository)),
  }
}
