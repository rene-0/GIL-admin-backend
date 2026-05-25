import { Transaction } from "sequelize"

export interface FindConversationByContactIdRepository {
  findConversationByContactId(
    request: FindConversationByContactIdRepository.Request,
    transaction?: Transaction,
  ): Promise<FindConversationByContactIdRepository.Response | null>
}

export namespace FindConversationByContactIdRepository {
  export type Request = {
    contactId: string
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
