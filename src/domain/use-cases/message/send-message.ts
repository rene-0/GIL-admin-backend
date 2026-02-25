import { Message } from "../../models/entities/Message"

export interface ISendMessage {
  sendMessage(request: ISendMessage.Request): Promise<ISendMessage.Output>
}

export namespace ISendMessage {
  export type Request = {
    content: string
    adminId: string
    contactId: string
  }

  export type Output = Message
}
