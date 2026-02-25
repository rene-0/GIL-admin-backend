import { Message } from "../../../domain/models/entities/Message"

export interface SendMessageRepository {
  sendMessage(request: SendMessageRepository.Request): Promise<SendMessageRepository.Response>
}

export namespace SendMessageRepository {
  export type Request = {
    content: string
    adminId: string
    contactId: string
    to: string
  }

  export type Response = Message
}
