export interface IGetMedia {
  getMessages(request: IGetMedia.Request): Promise<IGetMedia.Response>
}

export namespace IGetMedia {
  export type Request = {
    whatsappKey: string
    whatsappPhoneId: string
    mediaId: string
  }

  export type Response = {
    data: Buffer
    mimeType: string
  }
}
