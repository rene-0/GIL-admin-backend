export interface CreateMessageRepository {
  createMessage(request: CreateMessageRepository.Request): Promise<CreateMessageRepository.Response>
}

export namespace CreateMessageRepository {
  export type Request = {
    id: string
    content: string
    type: string
    adminId: string
    from: string
  }

  export type Response = {
    id: string
    content: string
    type: string
    adminId: string
    contactId: string
    createdAt: string
    updatedAt: string
  }
}
