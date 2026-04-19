import { QueryTypes } from "sequelize"
import { CreateContactRepository } from "../../../../data/protocols/contact/create-contact"
import { FindContactByIdRepository } from "../../../../data/protocols/contact/find-contact-by-id"
import { FindContactByPhoneNumberRepository } from "../../../../data/protocols/contact/find-contact-by-phone-number"
import { FindOrCreateContactRepository } from "../../../../data/protocols/contact/find-or-create-contact"
import { GetContactsRepository } from "../../../../data/protocols/contact/get-contacts-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class ContactsRepository
  implements
    FindContactByIdRepository,
    FindContactByPhoneNumberRepository,
    CreateContactRepository,
    FindOrCreateContactRepository,
    GetContactsRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async findOrCreateContact({ phoneNumber, name }: FindOrCreateContactRepository.Request): Promise<FindOrCreateContactRepository.Response> {
    const existing = await this.findContactByPhoneNumber({ phoneNumber })
    if (existing) {
      return existing
    }
    return await this.createContact({ name, phoneNumber })
  }

  async createContact({ name, phoneNumber }: CreateContactRepository.Request): Promise<CreateContactRepository.Response> {
    return await this.sequelize.query<CreateContactRepository.Response>(
      'insert into "Contacts" (name, "phoneNumber", "createdAt", "updatedAt") values (:name, :phoneNumber, NOW(), NOW()) returning id, name, "phoneNumber", "createdAt", "updatedAt"',
      {
        replacements: {
          name,
          phoneNumber,
        },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )
  }
  async findContactByPhoneNumber({ phoneNumber }: FindContactByPhoneNumberRepository.Request): Promise<FindContactByPhoneNumberRepository.Response> {
    return await this.sequelize.query<FindContactByPhoneNumberRepository.Response>(
      'select id, name, "phoneNumber", "createdAt", "updatedAt" from "Contacts" where "phoneNumber" = :phoneNumber',
      {
        replacements: {
          phoneNumber,
        },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )
  }

  async findContactById({ id }: FindContactByIdRepository.Request): Promise<FindContactByIdRepository.Response> {
    return await this.sequelize.query<FindContactByIdRepository.Response>(
      'select id, name, "phoneNumber", "createdAt", "updatedAt" from "Contacts" where id = :id',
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
      select id, name, "phoneNumber", "createdAt", "updatedAt"
      from "Contacts"
      order by name
    `,
      {
        type: QueryTypes.SELECT,
      },
    )
  }
}
