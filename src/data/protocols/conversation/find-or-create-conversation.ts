import { Transaction } from "sequelize"

export interface FindOrCreateConversationRepository {
  findOrCreateConversation(
    request: FindOrCreateConversationRepository.Request,
    transaction?: Transaction,
  ): Promise<FindOrCreateConversationRepository.Response | null>
}

export namespace FindOrCreateConversationRepository {
  export type Request = {
    contactId: string
    adminId?: string
    status?: string
    mode?: "ai" | "agent"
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
