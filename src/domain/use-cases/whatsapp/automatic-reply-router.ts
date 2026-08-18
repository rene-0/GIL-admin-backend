export interface IAutomaticReplyRouter {
  automaticReplyRouter: (request: IAutomaticReplyRouter.Request) => Promise<IAutomaticReplyRouter.Response>
}

export namespace IAutomaticReplyRouter {
  export type Request = {
    conversationId: string
  }

  export type Response = void
}
