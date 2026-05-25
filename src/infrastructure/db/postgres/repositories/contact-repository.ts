import { QueryTypes, Transaction } from "sequelize"
import { CreateContactRepository } from "../../../../data/protocols/contact/create-contact"
import { FindContactByIdRepository } from "../../../../data/protocols/contact/find-contact-by-id"
import { FindContactByPhoneNumberRepository } from "../../../../data/protocols/contact/find-contact-by-phone-number"
import { FindContactsRepository } from "../../../../data/protocols/contact/find-contacts-repository"
import { FindOrCreateContactRepository } from "../../../../data/protocols/contact/find-or-create-contact"
import { GetContactsRepository } from "../../../../data/protocols/contact/get-contacts-repository"
import { UpdateContactLastMessageAtRepository } from "../../../../data/protocols/contact/update-contact-last-message-at"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class ContactsRepository
  implements
    FindContactByIdRepository,
    FindContactByPhoneNumberRepository,
    FindContactsRepository,
    CreateContactRepository,
    FindOrCreateContactRepository,
    GetContactsRepository,
    UpdateContactLastMessageAtRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async findOrCreateContact(
    { phoneNumber, name }: FindOrCreateContactRepository.Request,
    transaction?: Transaction,
  ): Promise<FindOrCreateContactRepository.Response | null> {
    const existing = await this.findContactByPhoneNumber({ phoneNumber }, transaction)
    if (existing) {
      return existing
    }
    return await this.createContact({ name, phoneNumber }, transaction)
  }

  async createContact(
    { name, phoneNumber }: CreateContactRepository.Request,
    transaction?: Transaction,
  ): Promise<CreateContactRepository.Response | null> {
    return await this.sequelize.query<CreateContactRepository.Response>(
      'insert into "Contacts" (name, "phoneNumber", "createdAt", "updatedAt") values (:name, :phoneNumber, NOW(), NOW()) returning id, name, "phoneNumber", "lastMessageAt", "createdAt", "updatedAt"',
      {
        replacements: {
          name,
          phoneNumber,
        },
        type: QueryTypes.SELECT,
        plain: true,
        transaction,
      },
    )
  }

  async updateContactLastMessageAt(
    { id, lastMessageAt }: UpdateContactLastMessageAtRepository.Request,
    transaction?: Transaction,
  ): Promise<UpdateContactLastMessageAtRepository.Response | null> {
    return await this.sequelize.query<UpdateContactLastMessageAtRepository.Response>(
      `update "Contacts"
       set
        "lastMessageAt" = :lastMessageAt,
        "updatedAt" = NOW()
       where id = :id
       returning id, name, "phoneNumber", "lastMessageAt", "createdAt", "updatedAt"`,
      {
        replacements: {
          id,
          lastMessageAt,
        },
        type: QueryTypes.SELECT,
        plain: true,
        transaction,
      },
    )
  }

  async findContactByPhoneNumber(
    { phoneNumber }: FindContactByPhoneNumberRepository.Request,
    transaction?: Transaction,
  ): Promise<FindContactByPhoneNumberRepository.Response | null> {
    return await this.sequelize.query<FindContactByPhoneNumberRepository.Response>(
      'select id, name, "phoneNumber", "lastMessageAt", "createdAt", "updatedAt" from "Contacts" where "phoneNumber" = :phoneNumber',
      {
        replacements: {
          phoneNumber,
        },
        type: QueryTypes.SELECT,
        plain: true,
        transaction,
      },
    )
  }

  async findContactById({ id }: FindContactByIdRepository.Request): Promise<FindContactByIdRepository.Response | null> {
    return await this.sequelize.query<FindContactByIdRepository.Response>(
      'select id, name, "phoneNumber", "lastMessageAt", "createdAt", "updatedAt" from "Contacts" where id = :id',
      {
        replacements: {
          id,
        },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )
  }

  async getContacts(): Promise<GetContactsRepository.Response> {
    return await this.sequelize.query<GetContactsRepository.ContactRow>(
      `
      select id, name, "phoneNumber", "lastMessageAt", "createdAt", "updatedAt"
      from "Contacts"
      order by name
    `,
      {
        type: QueryTypes.SELECT,
      },
    )
  }

  async findContacts({ query }: FindContactsRepository.Request): Promise<FindContactsRepository.Response> {
    const queryTerm = `%${query.toLowerCase()}%`
    return await this.sequelize.query<FindContactsRepository.ContactRow>(
      `
      select id, name, "phoneNumber", "lastMessageAt", "createdAt", "updatedAt"
      from "Contacts"
      where lower(name) like :query or "phoneNumber" like :query
      order by name
    `,
      {
        replacements: {
          query: queryTerm,
        },
        type: QueryTypes.SELECT,
      },
    )
  }
}
