import { Message as ReturnMessage } from "../../models/entities/Message"

export interface IWhatsappMessageReceiver {
  receiveMessage: (request: IWhatsappMessageReceiver.Request) => Promise<IWhatsappMessageReceiver.Response>
}

export namespace IWhatsappMessageReceiver {
  export type Request = Message[]

  type Message = {
    contact: WAContact
    from: string
    id: string
    timestamp: string
  } & (Text | Image | Audio | Video | Document | Location | Contacts | Sticker | Reaction | Unsupported)

  interface WAContact {
    name: string
    wa_id: string
  }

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
    contacts: Contact[]
  }

  interface Contact {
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

  // interface Errors {
  //   code: number
  //   title: string
  //   message: string
  //   error_data: {
  //     details: string
  //   }
  // }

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

  export type Response = ReturnMessage[] | undefined
}
