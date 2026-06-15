import { QueryTypes } from "sequelize"
import { FindAdminByEmailRepository } from "../../../../data/protocols/admin/find-admin-by-e-mail-repository"
import { GetAdminByIdRepository } from "../../../../data/protocols/admin/get-admin-by-id"
import { UpdateAdminRepository } from "../../../../data/protocols/admin/update-admin-repository"
import { DoesAccountExistsRepository } from "../../../../data/protocols/authentication/does-account-exists"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class AdminRepository implements DoesAccountExistsRepository, FindAdminByEmailRepository, GetAdminByIdRepository, UpdateAdminRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async getAdminById(request: GetAdminByIdRepository.Request): Promise<GetAdminByIdRepository.Response> {
    const sql = `
      select id, name, email, password, "createdAt", "updatedAt"
      from "Admins"
      where id = :id
    `
    const admin = await this.sequelize.query<GetAdminByIdRepository.Response>(sql, {
      replacements: { id: request.id },
      type: QueryTypes.SELECT,
      plain: true,
    })

    return admin
  }
  async findAdminByEmail({ email }: FindAdminByEmailRepository.Request): Promise<FindAdminByEmailRepository.Response> {
    const sql = `
			select id, name, email, password, "failedAttempts", "createdAt", "updatedAt"
			from "Admins" u
			where email = :email
		`
    const user = await this.sequelize.query<FindAdminByEmailRepository.Response>(sql, {
      replacements: { email },
      type: QueryTypes.SELECT,
    })

    return user[0] ?? null
  }

  async updateAdmin(request: UpdateAdminRepository.Request): Promise<UpdateAdminRepository.Response> {
    const setParts: string[] = []
    const replacements: Record<string, unknown> = { id: request.id }

    if (request.name !== undefined) {
      setParts.push(`name = :name`)
      replacements.name = request.name
    }

    if (request.email !== undefined) {
      setParts.push(`email = :email`)
      replacements.email = request.email
    }

    if (request.password !== undefined) {
      setParts.push(`password = :password`)
      replacements.password = request.password
    }

    if (request.failedAttempts !== undefined) {
      setParts.push(`"failedAttempts" = :failedAttempts`)
      replacements.failedAttempts = request.failedAttempts
    }

    if (setParts.length === 0) {
      throw new Error("No admin fields provided to update")
    }

    const sql = `UPDATE "Admins" SET ${setParts.join(", ")}, "updatedAt" = NOW() WHERE id = :id RETURNING id, name, email, "createdAt", "updatedAt", "failedAttempts"`

    const [result] = await this.sequelize.query<UpdateAdminRepository.Response>(sql, {
      replacements,
      type: QueryTypes.SELECT,
    })

    return result
  }

  async doesItExists({ email }: DoesAccountExistsRepository.Request): Promise<DoesAccountExistsRepository.Response> {
    const sql = `
			select 1
			from "Admins" u
			where email = :email
		`
    const admin = await this.sequelize.query(sql, {
      replacements: { email },
      type: QueryTypes.SELECT,
    })

    return admin.length > 0
  }
}
