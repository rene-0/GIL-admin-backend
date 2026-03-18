import argon2 from "argon2"
import jwt from "jsonwebtoken"
import { IAuthentication } from "../../domain/use-cases/authentication/authentication"
import { FindAdminByEmailRepository } from "../protocols/admin/find-admin-by-e-mail-repository"

const PEPPER = process.env.PASSWORD_PEPPER ?? ""

export class Authentication implements IAuthentication {
  constructor(readonly adminRepository: FindAdminByEmailRepository) {}
  async authenticate(request: IAuthentication.Request): Promise<IAuthentication.Response> {
    const admin = await this.adminRepository.findAdminByEmail({ email: request.email })

    if (!admin) {
      return undefined
    }

    const isValid = await argon2.verify(admin.password, PEPPER + request.password)

    if (!isValid) {
      return undefined
    }

    const { id, email, name } = admin

    const expiresInSeconds = 60 * 60 // 1h

    const accessToken = jwt.sign({ id, email, name }, process.env.SECRETE_TOKEN, { expiresIn: "1h" })
    const refreshToken = jwt.sign({ id, email, name }, process.env.REFRESH_TOKEN, { expiresIn: "7d" })
    return { id, name, email, accessToken: { token: accessToken, expiresIn: expiresInSeconds }, refreshToken }
  }
}
