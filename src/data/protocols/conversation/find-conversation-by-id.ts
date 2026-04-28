export interface FindConversationByIdRepository {
  findConversationById(request: FindConversationByIdRepository.Request): Promise<FindConversationByIdRepository.Response | null>
}

export namespace FindConversationByIdRepository {
  export type Request = {
    id: string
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
