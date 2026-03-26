export interface FindOrCreateContactRepository {
  findOrCreateContact(request: FindOrCreateContactRepository.Request): Promise<FindOrCreateContactRepository.Response>
}

export namespace FindOrCreateContactRepository {
  export type Request = {
    name: string
    phoneNumber: string
  }

  export type Response = {
    id: string
    name: string
    phoneNumber: string
    createdAt: Date
    updatedAt: Date
  } | null
}
