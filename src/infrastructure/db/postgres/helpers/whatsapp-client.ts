import axios from "axios"

export class WhatsappClient implements IWhatsappClient {
  private readonly baseUrl = "https://graph.facebook.com/v22.0"

  constructor(
    private readonly accessToken: string,
    private readonly whatsappBusinessPhoneNumberId: string,
  ) {
    axios.defaults.baseURL = `${this.baseUrl}/${this.whatsappBusinessPhoneNumberId}`
    axios.defaults.headers.common["Authorization"] = `Bearer ${this.accessToken}`
    axios.defaults.headers.common["Content-Type"] = "application/json"
  }

  async sendMessage(request: WhatsappClient.SendMessage.Request): Promise<WhatsappClient.SendMessage.Response> {
    const response = await axios.post<WhatsappClient.SendMessage.Response>("/messages", {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: request.to,
      type: "text",
      text: {
        body: request.body,
      },
    })
    return response.data
  }
}

export interface IWhatsappClient {
  sendMessage(request: WhatsappClient.SendMessage.Request): Promise<WhatsappClient.SendMessage.Response>
}

namespace WhatsappClient {
  export namespace SendMessage {
    export type Request = {
      to: string
      body: string
    }

    export type Response = {
      messaging_product: string
      contacts: Contact[]
      messages: Message[]
    }

    type Contact = {
      input: string
      wa_id: string
    }

    type Message = {
      id: string
    }
  }
}
