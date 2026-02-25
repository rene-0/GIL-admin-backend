import { QueryTypes } from "sequelize"
import { FindContactByIdRepository } from "../../../../data/protocols/contact/find-contact-by-id"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class ContactsRepository implements FindContactByIdRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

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
}
