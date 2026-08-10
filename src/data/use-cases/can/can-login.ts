import argon2 from "argon2"
import { ICanLogin } from "../../../domain/use-cases/can/can-login"
import { FindAdminByEmailRepository } from "../../protocols/admin/find-admin-by-e-mail-repository"
import { UpdateAdminRepository } from "../../protocols/admin/update-admin-repository"

const PEPPER = process.env.PASSWORD_PEPPER ?? ""
const MAX_FAILED_ATTEMPTS = process.env.MAX_FAILED_ATTEMPTS ? parseInt(process.env.MAX_FAILED_ATTEMPTS) : 3

export class CanLogin implements ICanLogin {
  constructor(readonly adminRepository: FindAdminByEmailRepository & UpdateAdminRepository) {}
  async canLogin({ email, password }: ICanLogin.Request): Promise<ICanLogin.Response> {
    const admin = await this.adminRepository.findAdminByEmail({ email })

    if (!admin) {
      return { error: true, message: "Credenciais inválidas" }
    }

    const failedAttempts = admin.failedAttempts ?? 0
    if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
      return { error: true, message: "Conta bloqueada" }
    }

    const isValid = await argon2.verify(admin.password, password, { secret: Buffer.from(PEPPER) })

    if (!isValid) {
      const failedAttempts = (admin.failedAttempts ?? 0) + 1

      await this.adminRepository.updateAdmin({
        id: admin.id,
        failedAttempts,
      })

      return { error: true, message: "Credencias inválidas" }
    }
    return { error: false, message: "" }
  }
}
