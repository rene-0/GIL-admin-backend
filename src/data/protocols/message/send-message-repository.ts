import { Transaction } from "sequelize"
import { Message } from "../../../domain/models/entities/Message"

export interface SendMessageRepository {
  sendMessage(
    request: SendMessageRepository.Request,
    whatsappCredentials: SendMessageRepository.WhatsappCredentials,
    transaction?: Transaction,
  ): Promise<SendMessageRepository.Response | null>
}

export namespace SendMessageRepository {
  export type Request = {
    content: string
    adminId?: string
    contactId: string
    conversationId: string
    to: string
    sender: Message["sender"]
  }

  export type WhatsappCredentials = {
    whatsappKey: string
    whatsappPhoneId: string
    whatsappAccountId: string
  }

  export type Response = {
    id: string
    content: string
    type: string
    adminId: string
    from: string
    contactId: string
    conversationId: string
    sender: Message["sender"]
    sentAt: string
    createdAt: string
    updatedAt: string
  }
}
