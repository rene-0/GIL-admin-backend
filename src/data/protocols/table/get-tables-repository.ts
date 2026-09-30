export interface GetTablesRepository {
  getTables: () => Promise<GetTablesRepository.Response>
}

export namespace GetTablesRepository {
  export type Table = {
    id: string
    name: string
    active: boolean
    createdAt: string
    updatedAt: string
  }

  export type Response = Table[]
}
