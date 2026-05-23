import { Contact } from "../../../domain/models/entities/Contact"
import { IGetContacts } from "../../../domain/use-cases/contact/get-contacts"
import { GetContactsRepository } from "../../protocols/contact/get-contacts-repository"

export class GetContacts implements IGetContacts {
  constructor(private readonly getContactsRepository: GetContactsRepository) {}

  async getContacts(): Promise<IGetContacts.Response> {
    const contacts = await this.getContactsRepository.getContacts()
    return contacts.map(
      (contact) => new Contact(contact.id, contact.name, contact.phoneNumber, contact.lastMessageAt, contact.createdAt, contact.updatedAt),
    )
  }
}
