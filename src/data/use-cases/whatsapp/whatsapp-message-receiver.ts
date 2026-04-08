import { IWhatsappMessageReceiver } from "../../../domain/use-cases/whatsapp/whatsapp-message-receiver"
import { FindOrCreateContactRepository } from "../../protocols/contact/find-or-create-contact"
import { CreateMessageRepository } from "../../protocols/message/create-message-repository"

export class WhatsappMessageReceiver implements IWhatsappMessageReceiver {
  constructor(
    private readonly messageRepository: CreateMessageRepository,
    private readonly contactsRepository: FindOrCreateContactRepository,
  ) {}
  async receiveMessage(request: IWhatsappMessageReceiver.Request): Promise<IWhatsappMessageReceiver.Response> {
    let messages: IWhatsappMessageReceiver.Response = []
    for (const message of request) {
      const contact = await this.contactsRepository.findOrCreateContact({ phoneNumber: message.from, name: message.contactName }) // needs to change to find or create
      if (!this.isSupportedMessageType(message)) {
        console.log("Unsupported message type", JSON.stringify(message))
        return
      }
      const newMessage = await this.messageRepository.createMessage({
        id: message.id,
        content: this.extractMessageContent(message),
        type: message.type,
        adminId: null,
        from: message.from,
        contactId: contact.id,
      })
      messages.push({ ...newMessage, sender: "customer" })
    }
    return messages
  }

  private isSupportedMessageType(message: IWhatsappMessageReceiver.Request[number]): boolean {
    const supportedTypes = ["text", "image", "audio", "video", "document", "location", "contacts", "sticker"]
    return supportedTypes.includes(message.type)
  }

  private extractMessageContent(message: IWhatsappMessageReceiver.Request[number]): string {
    switch (message.type) {
      case "text":
        return message.text?.body || ""
      case "image":
        return message.type || ""
      case "audio":
        return message.type || ""
      case "video":
        return message.type || ""
      case "document":
        return message.type || ""
      case "location":
        return message.type
      case "contacts":
        return message.type
      case "sticker":
        return message.type
      default:
        return ""
    }
  }
}
