import { IGetMessages } from "../../../domain/use-cases/message/get-messages"
import { FindContactMessagesRepository } from "../../protocols/message/find-contact-messages-repository"

export class GetMessages implements IGetMessages {
  constructor(private readonly findContactMessagesRepository: FindContactMessagesRepository) {}
  async getMessages({ contactId }: IGetMessages.Request): Promise<IGetMessages.Response> {
    const messages = await this.findContactMessagesRepository.findContactMessages({ contactId })
    return messages.map((message) => ({ ...message, sender: message.from === process.env.WB_PHONE_ID ? "agent" : "customer" }))
  }
}
