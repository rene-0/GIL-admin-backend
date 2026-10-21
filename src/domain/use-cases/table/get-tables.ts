import { EstablishmentTable } from '../../models/entities/EstablishmentTable'

export interface IGetTables {
  getTables: () => Promise<IGetTables.Response>
}

export namespace IGetTables {
  export type Response = EstablishmentTable[]
}
