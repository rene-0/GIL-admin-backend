import { EstablishmentTable } from '../../models/entities/EstablishmentTable'

export interface IUpdateTable {
  updateTable: (request: IUpdateTable.Request) => Promise<IUpdateTable.Response>
}

export namespace IUpdateTable {
  export type Request = {
    id: string
    name?: string
    active?: boolean
  }

  export type Response = EstablishmentTable | null
}
