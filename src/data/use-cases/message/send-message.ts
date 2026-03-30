import { ISendMessage } from "../../../domain/use-cases/message/send-message"
import { FindContactByIdRepository } from "../../protocols/contact/find-contact-by-id"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"

export class SendMessage implements ISendMessage {
  constructor(
    private readonly findContactById: FindContactByIdRepository,
    private readonly sendMessageRepository: SendMessageRepository,
  ) {}

  async sendMessage(request: ISendMessage.Request): Promise<ISendMessage.Response> {
    const contact = await this.findContactById.findContactById({ id: request.contactId })

    const message = await this.sendMessageRepository.sendMessage({
      content: request.content,
      adminId: request.adminId,
      contactId: request.contactId,
      to: contact.phoneNumber,
    })

    return { ...message, sender: "agent", type: "text" }
  }
}
