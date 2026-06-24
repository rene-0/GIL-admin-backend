import { Transaction } from "sequelize"

export interface FindConversationByIdRepository {
  findConversationById(
    request: FindConversationByIdRepository.Request,
    transaction?: Transaction,
  ): Promise<FindConversationByIdRepository.Response | null>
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
}
