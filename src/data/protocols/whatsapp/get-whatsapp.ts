export interface IGetWhatsapp {
  getWhatsapp(): Promise<IGetWhatsapp.Response>
}

export namespace IGetWhatsapp {
  export type Response = {
    accessToken: string
    whatsappBusinessPhoneNumberId: string
  }
}
