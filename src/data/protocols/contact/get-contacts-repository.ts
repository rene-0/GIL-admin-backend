export interface GetContactsRepository {
  getContacts: () => Promise<GetContactsRepository.Response>
}

export namespace GetContactsRepository {
  export type ContactRow = {
    id: string
    name: string
    phoneNumber: string
    lastMessageAt: string | null
    createdAt: string
    updatedAt: string
  }

  export type Response = ContactRow[]
}
