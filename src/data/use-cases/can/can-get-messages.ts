import { ICanGetMessages } from "../../../domain/use-cases/can/can-get-messages"
import { FindContactByIdRepository } from "../../protocols/contact/find-contact-by-id"

export class CanGetMessages implements ICanGetMessages {
  constructor(private readonly findContactByIdRepository: FindContactByIdRepository) {}
  async canGetMessages({ contactId }: ICanGetMessages.Request): Promise<ICanGetMessages.Response> {
    const contact = await this.findContactByIdRepository.findContactById({ id: contactId })

    if (!contact) {
      return false
    }

    return true
  }
}
