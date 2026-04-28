import { Request } from "express"
import { IWhatsappMessageReceiver } from "../../../../domain/use-cases/whatsapp/whatsapp-message-receiver"
import { ok, serverError } from "../../../helpers/http-helper"
import { SocketIoHelper } from "../../../helpers/SocketIoHelper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class WhatsappWebhookController implements HttpController {
  constructor(private readonly whatsappMessageReceiver: IWhatsappMessageReceiver) {}

  async handle(request: WhatsappWebhookController.HttpRequest): Promise<HttpResponse<any>> {
    try {
      if ("messages" in request.body.entry[0].changes[0].value && request.body.entry[0].changes[0].value.messages) {
        const receivedMessages = request.body.entry[0].changes[0].value.messages
        console.log("Received new message:", JSON.stringify(receivedMessages, null, 2))
        const messages = await this.whatsappMessageReceiver.receiveMessage(
          receivedMessages.map((message) => ({
            ...message,
            contactName: request.body.entry[0].changes[0].value.contacts?.[0]?.profile.name || "",
          })),
        )
        if (!messages) {
          return serverError(new Error("Failed to process incoming message"))
        }
        messages.map((message) => SocketIoHelper.instance.io.emit("new-message", message))
      }

      if ("statuses" in request.body.entry[0].changes[0].value) {
        console.log("Received WhatsApp status update:", JSON.stringify(request.body.entry[0].changes[0].value.statuses, null, 2))
        // await this.whatsappMessageReceiver.receiveStatus(request.body.entry[0].changes[0].value.status)
        // implement latter
      }

      return ok({})
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace WhatsappWebhookController {
  export type HttpRequest = Request<any, any, Body>

  export interface Body {
    object: string
    entry: Entry[]
  }

  interface Entry {
    id: string
    changes: Change[]
  }

  interface Change {
    value: Value
    field: string
  }

  interface Value {
    messaging_product: string
    metadata: Metadata
    contacts?: Contact[]
    messages?: Message[]
    statuses?: Status[]
  }

  interface Status {
    id: string
    status: string
    timestamp: string
    recipient_id: string
    pricing: Pricing
  }

  interface Pricing {
    billable: boolean
    pricing_model: string
    category: string
    type: string
  }

  interface Metadata {
    display_phone_number: string
    phone_number_id: string
  }

  interface Contact {
    profile: Profile
    wa_id: string
  }

  interface Profile {
    name: string
  }

  type Message = {
    from: string
    id: string
    timestamp: string
  } & (Text | Image | Audio | Video | Document | Location | Contacts | Sticker | Reaction | Unsupported)

  interface Text {
    type: "text"
    text: {
      body: string
    }
  }

  interface Image {
    type: "image"
    image: {
      mime_type: string
      sha256: string
      id: string
      caption?: string
    }
  }

  interface Audio {
    type: "audio"
    audio: {
      mime_type: string
      sha256: string
      id: string
      voice: boolean
    }
  }

  interface Video {
    type: "video"
    video: {
      mime_type: string
      sha256: string
      id: string
      caption?: string
    }
  }

  interface Document {
    type: "document"
    document: {
      filename: string
      mime_type: string
      sha256: string
      id: string
      caption?: string
    }
  }

  interface Location {
    type: "location"
    location: {
      address: string
      latitude: number
      longitude: number
      name: string
      url: string
    }
  }

  interface Contacts {
    type: "contacts"
    contacts: ContactMessage[]
  }

  interface ContactMessage {
    name: {
      first_name: string
      last_name: string
      formatted_name: string
    }
    phones: [
      {
        phone: string
        wa_id: string
        type: string
      },
    ]
  }

  interface Sticker {
    type: "sticker"
    sticker: {
      mime_type: string
      sha256: string
      id: string
      animated: boolean
    }
  }

  interface Reaction {
    type: "reaction"
    reaction: {
      message_id: string
      emoji?: string
    }
  }

  interface Unsupported {
    type: "unsupported"
  }

  export type Response = any
}
