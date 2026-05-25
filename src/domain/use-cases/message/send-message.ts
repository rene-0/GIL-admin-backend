import { Message } from "../../models/entities/Message"

export interface ISendMessage {
  sendMessage(request: ISendMessage.Request): Promise<ISendMessage.Response>
}

export namespace ISendMessage {
  export type Request = {
    content: string
    adminId: string
    conversationId: string
  }

  export type Response = Message
}
