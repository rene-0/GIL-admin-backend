import { Message as MessageModel } from "../../models/entities/Message"
import { Order } from "../../models/entities/Order"

export interface IWhatsappMessageHandler {
  receiveMessage: (request: IWhatsappMessageHandler.Request) => Promise<IWhatsappMessageHandler.Response>
}

export namespace IWhatsappMessageHandler {
  export type Request = {
    eventId: string
  }

  export interface WhatsappEventPayload {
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

  export type Message = {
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

  export type Response =
    | {
        messages: MessageModel[]
        order?: Order
      }
    | undefined
}
