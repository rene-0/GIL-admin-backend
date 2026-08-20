export interface ISendMessageTypeReply {
  sendMessageTypeReply: (request: ISendMessageTypeReply.Request) => Promise<ISendMessageTypeReply.Response>
}

export namespace ISendMessageTypeReply {
  export type Request = {
    conversationId: string
  }

  export type Response = void
}
