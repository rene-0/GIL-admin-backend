import { Transaction } from "sequelize"

export interface CreateMessageRepository {
  createMessage(request: CreateMessageRepository.Request, transaction?: Transaction): Promise<CreateMessageRepository.Response | null>
}

export namespace CreateMessageRepository {
  export type Request = {
    id: string
    content: string
    type: string
    adminId?: string
    from: string
    contactId: string
    conversationId: string
    sender: string
    sentAt: string
  }

  export type Response = {
    id: string
    content: string
    type: string
    adminId: string
    from: string
    contactId: string
    conversationId: string
    sender: "agent" | "customer" | "ai"
    sentAt: string
    createdAt: string
    updatedAt: string
  }
}
