import { Transaction } from "sequelize"

export interface CreateConversationRepository {
  createConversation(request: CreateConversationRepository.Request, transaction?: Transaction): Promise<CreateConversationRepository.Response | null>
}

export namespace CreateConversationRepository {
  export type Request = {
    contactId: string
    adminId?: string | null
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
