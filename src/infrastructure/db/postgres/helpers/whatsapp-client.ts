import axios, { AxiosInstance } from 'axios'

export class WhatsappClient implements IWhatsappClient {
  private axiosInstance: AxiosInstance
  private readonly baseUrl = 'https://graph.facebook.com/v23.0'

  constructor(
    private readonly accessToken: string,
    private readonly whatsappBusinessPhoneNumberId: string,
  ) {
    this.axiosInstance = axios.create({
      baseURL: `${this.baseUrl}/${this.whatsappBusinessPhoneNumberId}`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.accessToken}`,
      },
    })
  }

  async sendMessage(request: WhatsappClient.SendMessage.Request): Promise<WhatsappClient.SendMessage.Response> {
    try {
      const response = await this.axiosInstance.post<WhatsappClient.SendMessage.Response>('/messages', {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: request.to,
        type: 'text',
        text: {
          body: request.body,
        },
      })
      return response.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Error response from WhatsApp API:', {
          status: error.response?.status,
          data: error.response?.data,
        })
      }
      throw error
    }
  }

  async downloadMedia(mediaId: string): Promise<Buffer> {
    const media = await this.downloadMediaFile(mediaId)

    return media.data
  }

  async downloadMediaFile(mediaId: string): Promise<WhatsappClient.DownloadMedia.Response> {
    const mediaMetadata = await this.getMediaMetadata(mediaId)

    const media = await axios.get<ArrayBuffer>(mediaMetadata.url, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
      responseType: 'arraybuffer',
    })

    return {
      data: Buffer.from(media.data),
      mimeType: mediaMetadata.mime_type,
    }
  }

  async getMediaMetadata(mediaId: string): Promise<WhatsappClient.GetMediaMetadata.Response> {
    const response = await axios.get<WhatsappClient.GetMediaMetadata.Response>(`${this.baseUrl}/${mediaId}`, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    })

    return response.data
  }
}

export interface IWhatsappClient {
  sendMessage(request: WhatsappClient.SendMessage.Request): Promise<WhatsappClient.SendMessage.Response>
  downloadMedia(mediaId: string): Promise<Buffer>
  downloadMediaFile(mediaId: string): Promise<WhatsappClient.DownloadMedia.Response>
  getMediaMetadata(mediaId: string): Promise<WhatsappClient.GetMediaMetadata.Response>
}

export namespace WhatsappClient {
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

  export namespace GetMediaMetadata {
    export type Response = {
      url: string
      mime_type: string
      sha256: string
      file_size: number
      id: string
      messaging_product: 'whatsapp'
    }
  }

  export namespace DownloadMedia {
    export type Response = {
      data: Buffer
      mimeType: string
    }
  }
}
