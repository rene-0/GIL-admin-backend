import axios, { AxiosInstance } from "axios"

export class WhatsappClient implements IWhatsappClient {
  private axiosInstance: AxiosInstance
  private readonly baseUrl = "https://graph.facebook.com/v22.0"

  constructor(
    private readonly accessToken: string,
    private readonly whatsappBusinessPhoneNumberId: string,
  ) {
    this.axiosInstance = axios.create({
      baseURL: `${this.baseUrl}/${this.whatsappBusinessPhoneNumberId}`,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.accessToken}`,
      },
    })
  }

  async sendMessage(request: WhatsappClient.SendMessage.Request): Promise<WhatsappClient.SendMessage.Response> {
    try {
      const response = await this.axiosInstance.post<WhatsappClient.SendMessage.Response>("/messages", {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: request.to,
        type: "text",
        text: {
          body: request.body,
        },
      })
      return response.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Error response from WhatsApp API:", {
          status: error.response?.status,
          data: error.response?.data,
        })
      }
      throw error
    }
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
