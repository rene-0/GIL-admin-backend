import { QueryTypes } from "sequelize"
import { FindAdminByEmailRepository } from "../../../../data/protocols/admin/find-admin-by-e-mail-repository"
import { DoesAccountExistsRepository } from "../../../../data/protocols/authentication/does-account-exists"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class AdminRepository implements DoesAccountExistsRepository, FindAdminByEmailRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async findAdminByEmail({ email }: FindAdminByEmailRepository.Request): Promise<FindAdminByEmailRepository.Response> {
    const sql = `
			select id, name, email, password, "createdAt", "updatedAt"
			from "Admins" u
			where email = :email
		`
    const user = await this.sequelize.query<FindAdminByEmailRepository.Response>(sql, {
      replacements: { email },
      type: QueryTypes.SELECT,
    })

    return user[0]
  }

  async doesItExists({ email }: DoesAccountExistsRepository.Request): Promise<DoesAccountExistsRepository.Response> {
    const sql = `
			select 1
			from "Admin" u
			where email = :email
		`
    const admin = await this.sequelize.query(sql, {
      replacements: { email },
      type: QueryTypes.SELECT,
    })

    return admin.length > 0
  }
}
