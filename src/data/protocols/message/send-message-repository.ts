export interface SendMessageRepository {
  sendMessage(request: SendMessageRepository.Request): Promise<SendMessageRepository.Response>
}

export namespace SendMessageRepository {
  export type Request = {
    content: string
    adminId: string
    contactId: string
    to: string
  }

  export type Response = {
    id: string
    content: string
    type: string
    adminId: string
    from: string
    contactId: string
    createdAt: string
    updatedAt: string
  }
}
