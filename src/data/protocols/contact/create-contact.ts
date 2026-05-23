export interface CreateContactRepository {
  createContact(request: CreateContactRepository.Request): Promise<CreateContactRepository.Response | null>
}

export namespace CreateContactRepository {
  export type Request = {
    name: string
    phoneNumber: string
  }

  export type Response = {
    id: string
    name: string
    phoneNumber: string
    lastMessageAt: Date | null
    createdAt: Date
    updatedAt: Date
  }
}
