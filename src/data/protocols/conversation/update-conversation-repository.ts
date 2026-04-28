export interface UpdateConversationRepository {
  updateConversation: (request: UpdateConversationRepository.Request) => Promise<UpdateConversationRepository.Response | null>
}

export namespace UpdateConversationRepository {
  export type Request = {
    id: string
    contactId?: string
    adminId?: string
    status?: string
    mode?: string
  }

  export type Response = {
    id: string
    contactId: string
    adminId: string | null
    status: "open" | "closed"
    mode: "ai" | "agent"
    createdAt: string
    updatedAt: string
  }
}
