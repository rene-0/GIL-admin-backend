import { Conversation } from "../../models/entities/Conversation"

export interface IGetConversations {
  getConversations: () => Promise<IGetConversations.Response>
}

export namespace IGetConversations {
  export type Response = Conversation[]
}
