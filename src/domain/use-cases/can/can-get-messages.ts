export interface ICanGetMessages {
  canGetMessages(request: ICanGetMessages.Request): Promise<ICanGetMessages.Response>
}

export namespace ICanGetMessages {
  export type Request = {
    contactId: string
  }

  export type Response = boolean
}
