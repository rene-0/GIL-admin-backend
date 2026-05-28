export interface IFindOrCreateConversation {
  findOrCreateConversation(request: IFindOrCreateConversation.Request): Promise<IFindOrCreateConversation.Response | null>
}

export namespace IFindOrCreateConversation {
  export type Request = {
    contactId: string
    adminId?: string | null
    status?: "open" | "closed"
    mode: "ai" | "agent"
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
