export interface IDeleteConversation {
  deleteConversation: (request: IDeleteConversation.Request) => Promise<IDeleteConversation.Response>
}

export namespace IDeleteConversation {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
