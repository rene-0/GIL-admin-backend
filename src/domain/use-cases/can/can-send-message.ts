export interface ICanSendMessage {
  canSendMessage(request: ICanSendMessage.Request): Promise<ICanSendMessage.Response>
}

export namespace ICanSendMessage {
  export type Request = {
    conversationId: string
  }

  export type Response = boolean
}
