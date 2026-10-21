export interface DeleteTableRepository {
  deleteTable: (request: DeleteTableRepository.Request) => Promise<DeleteTableRepository.Response>
}

export namespace DeleteTableRepository {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
