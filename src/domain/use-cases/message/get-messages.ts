import { Message } from "../../models/entities/Message"

export interface IGetMessages {
  getMessages(request: IGetMessages.Request): Promise<IGetMessages.Response>
}

export namespace IGetMessages {
  export type Request = {
    conversationId: string
    offset?: number
    limit?: number
  }

  export type Response = Message[]
}
