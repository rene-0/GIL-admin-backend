import { Contact } from "../../../domain/models/entities/Contact"
import { IFindContacts } from "../../../domain/use-cases/contact/find-contacts"
import { FindContactsRepository } from "../../protocols/contact/find-contacts-repository"

export class FindContacts implements IFindContacts {
  constructor(private readonly findContactsRepository: FindContactsRepository) {}

  async findContacts(
    request: IFindContacts.Request,
  ): Promise<IFindContacts.Response> {
    const contacts = await this.findContactsRepository.findContacts(request)
    return contacts.map(
      (contact) =>
        new Contact(
          contact.id,
          contact.name,
          contact.phoneNumber,
          contact.createdAt,
          contact.updatedAt,
        ),
    )
  }
}
