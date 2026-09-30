export interface CreateTableRepository {
  createTable: (request: CreateTableRepository.Request) => Promise<CreateTableRepository.Response>
}

export namespace CreateTableRepository {
  export type Request = {
    name: string
  }

  export type Response = {
    id: string
    name: string
    active: boolean
    createdAt: string
    updatedAt: string
  }
}
