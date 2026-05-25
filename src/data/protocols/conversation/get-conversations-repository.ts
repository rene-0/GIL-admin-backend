export interface GetConversationsRepository {
  getConversations: (status?: GetConversationsRepository.Status) => Promise<GetConversationsRepository.Response>
}

export namespace GetConversationsRepository {
  export type Status = "open" | "closed"

  export type ConversationRow = {
    id: string
    contactId: string
    adminId: string | null
    status: "open" | "closed"
    mode: "ai" | "agent"
    createdAt: string
    updatedAt: string
    contact: {
      id: string
      name: string
      phoneNumber: string
      lastMessageAt: string | null
      createdAt: string
      updatedAt: string
    }
    latestMessage?: {
      id: string
      content: string
      type: string
      from: string
      contactId: string
      adminId: string | null
      conversationId: string
      sender: "agent" | "customer" | "ai"
      sentAt: string
      createdAt: string
      updatedAt: string
    }
  }

  export type Response = ConversationRow[]
}
