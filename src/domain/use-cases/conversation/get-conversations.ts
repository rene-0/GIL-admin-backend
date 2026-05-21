import { Conversation } from "../../models/entities/Conversation"

export interface IGetConversations {
  getConversations: (status?: IGetConversations.Status) => Promise<IGetConversations.Response>
}

export namespace IGetConversations {
  export type Status = "open" | "closed"
  export type Response = Conversation[]
}
