import { QueryTypes } from "sequelize"
import { GetUserByIdRepository } from "../../../../data/protocols/user/get-user-by-id"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class UserRepository implements GetUserByIdRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async getUserById(request: GetUserByIdRepository.Request): Promise<GetUserByIdRepository.Response> {
    const sql = `
      SELECT id, name, email, "phoneNumber", "createdAt", "updatedAt"
      FROM "Users"
      WHERE id = :id
    `
    const [user] = await this.sequelize.query<GetUserByIdRepository.Response>(sql, {
      replacements: { id: request.id },
      type: QueryTypes.SELECT,
    })
    return user
  }
}
