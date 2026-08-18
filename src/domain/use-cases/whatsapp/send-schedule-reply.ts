export interface ISendScheduleReply {
  sendScheduleReply: (request: ISendScheduleReply.Request) => Promise<ISendScheduleReply.Response>
}

export namespace ISendScheduleReply {
  export type Request = {
    conversationId: string
  }

  export type Response = boolean
}
