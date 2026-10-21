export interface GetTableRepository {
  getTable: (request: GetTableRepository.Request) => Promise<GetTableRepository.Response>
}

export namespace GetTableRepository {
  export type Request = { id: string }

  export type Response = {
    id: string
    name: string
    active: boolean
    createdAt: string
    updatedAt: string
  } | null
}
