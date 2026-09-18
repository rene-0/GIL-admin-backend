import { Message } from '../../models/entities/Message'

export interface IAutomaticReplyRouter {
  automaticReplyRouter: (request: IAutomaticReplyRouter.Request) => Promise<IAutomaticReplyRouter.Response>
}

export namespace IAutomaticReplyRouter {
  export type Request = {
    conversationId: string
    messages: Message[]
  }

  export type Response = void
}
