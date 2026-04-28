import { Conversation } from "../../models/entities/Conversation"

export interface ICreateConversation {
  createConversation: (request: ICreateConversation.Request) => Promise<ICreateConversation.Response>
}

export namespace ICreateConversation {
  export type Request = {
    contactId: string
    adminId?: string
    status?: string
    mode?: string
  }

  export type Response = Conversation | null
}
