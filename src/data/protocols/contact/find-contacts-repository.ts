export interface FindContactsRepository {
  findContacts(request: FindContactsRepository.Request): Promise<FindContactsRepository.Response>
}

export namespace FindContactsRepository {
  export type Request = {
    query: string
  }

  export type ContactRow = {
    id: string
    name: string
    phoneNumber: string
    lastMessageAt: string
    createdAt: string
    updatedAt: string
  }

  export type Response = ContactRow[]
}
