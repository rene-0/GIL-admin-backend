import { Conversation } from "../../models/entities/Conversation"

export interface IFindConversationByContactId {
  findConversationByContactId: (request: IFindConversationByContactId.Request) => Promise<IFindConversationByContactId.Response>
}

export namespace IFindConversationByContactId {
  export type Request = {
    contactId: string
  }

  export type Response = Conversation | null
}
