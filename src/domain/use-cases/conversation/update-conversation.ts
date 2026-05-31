import { Conversation } from "../../models/entities/Conversation"

export interface IUpdateConversation {
  updateConversation: (request: IUpdateConversation.Request) => Promise<IUpdateConversation.Response>
}

export namespace IUpdateConversation {
  export type Request = {
    id: string
    contactId?: string
    adminId?: string
    status?: string
    mode?: "ai" | "agent"
  }

  export type Response = Conversation
}
