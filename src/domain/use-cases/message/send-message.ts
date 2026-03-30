import { Message } from "../../models/entities/Message"

export interface ISendMessage {
  sendMessage(request: ISendMessage.Request): Promise<ISendMessage.Response>
}

export namespace ISendMessage {
  export type Request = {
    content: string
    adminId: string
    contactId: string
  }

  export type Response = Message & { sender: "agent"; type: "text" }
}
