import { Conversation } from "../../models/entities/Conversation"

export interface IFindOrCreateConversation {
  findOrCreateConversation: (request: IFindOrCreateConversation.Request) => Promise<IFindOrCreateConversation.Response>
}

export namespace IFindOrCreateConversation {
  export type Request = {
    contactId: string
    adminId?: string
    status?: string
    mode?: string
  }

  export type Response = Conversation
}
