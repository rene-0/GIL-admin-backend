import { Conversation } from "../../models/entities/Conversation"

export interface IFindConversationById {
  findConversationById: (request: IFindConversationById.Request) => Promise<IFindConversationById.Response>
}

export namespace IFindConversationById {
  export type Request = {
    id: string
  }

  export type Response = Conversation | null
}
