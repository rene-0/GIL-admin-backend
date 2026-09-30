import { EstablishmentTable } from '../../models/entities/EstablishmentTable'

export interface ICreateTable {
  createTable: (request: ICreateTable.Request) => Promise<ICreateTable.Response>
}

export namespace ICreateTable {
  export type Request = {
    name: string
  }

  export type Response = EstablishmentTable
}
