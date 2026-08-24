import { Transaction } from "sequelize"

export interface GetConversationTextMessagesRepository {
  getConversationTextMessages(
    request: GetConversationTextMessagesRepository.Request,
    transaction?: Transaction,
  ): Promise<GetConversationTextMessagesRepository.Response>
}

export namespace GetConversationTextMessagesRepository {
  export type Request = {
    conversationId: string
  }

  export type Response = Array<{
    id: string
    content: string
    type: string
    from: string
    contactId: string
    adminId: string
    conversationId: string
    sender: "agent" | "customer" | "ai"
    sentAt: string
    createdAt: string
    updatedAt: string
  }>
}
