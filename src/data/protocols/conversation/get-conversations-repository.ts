export interface GetConversationsRepository {
  getConversations: () => Promise<GetConversationsRepository.Response>
}

export namespace GetConversationsRepository {
  export type ConversationRow = {
    id: string
    contactId: string
    adminId: string | null
    status: "open" | "closed"
    mode: "ai" | "agent"
    createdAt: string
    updatedAt: string
  }

  export type Response = ConversationRow[]
}
