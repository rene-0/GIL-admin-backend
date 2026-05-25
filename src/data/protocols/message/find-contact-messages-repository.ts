export interface FindContactMessagesRepository {
  findContactMessages(request: FindContactMessagesRepository.Request): Promise<FindContactMessagesRepository.Response>
}

export namespace FindContactMessagesRepository {
  export type Request = {
    contactId: string
    offset?: number
    limit?: number
  }

  export type Response = Array<{
    id: string
    content: string
    type: string
    from: string
    contactId: string
    adminId: string
    conversationId: string
    sender: "agent" | "customer" | "ai"
    sentAt: string
    createdAt: string
    updatedAt: string
  }>
}
