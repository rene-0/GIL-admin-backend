export interface UpdateTableRepository {
  updateTable: (request: UpdateTableRepository.Request) => Promise<UpdateTableRepository.Response>
}

export namespace UpdateTableRepository {
  export type Request = {
    id: string
    name?: string
    active?: boolean
  }

  export type Response = {
    id: string
    name: string
    active: boolean
    createdAt: string
    updatedAt: string
  } | null
}
