import { Transaction } from "sequelize"

export interface SendMessageRepository {
  sendMessage(request: SendMessageRepository.Request, transaction?: Transaction): Promise<SendMessageRepository.Response | null>
}

export namespace SendMessageRepository {
  export type Request = {
    content: string
    adminId?: string
    contactId: string
    conversationId: string
    to: string
    sender: "agent" | "customer" | "ai"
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
