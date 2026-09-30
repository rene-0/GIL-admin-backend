export interface IDeleteTable {
  deleteTable: (request: IDeleteTable.Request) => Promise<IDeleteTable.Response>
}

export namespace IDeleteTable {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
