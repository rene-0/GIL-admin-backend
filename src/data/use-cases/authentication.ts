import jwt from "jsonwebtoken"
import { IAuthentication } from "../../domain/use-cases/authentication/authentication"
import { FindAdminByEmailRepository } from "../protocols/admin/find-admin-by-e-mail-repository"
import { UpdateAdminRepository } from "../protocols/admin/update-admin-repository"

const SECRETE_TOKEN = process.env.SECRETE_TOKEN || ""
const REFRESH_TOKEN = process.env.REFRESH_TOKEN || ""
export class Authentication implements IAuthentication {
  constructor(readonly adminRepository: FindAdminByEmailRepository & UpdateAdminRepository) {}

  async authenticate(request: IAuthentication.Request): Promise<IAuthentication.Response> {
    const admin = await this.adminRepository.findAdminByEmail({ email: request.email })

    if (!admin) {
      return null
    }

    await this.adminRepository.updateAdmin({
      id: admin.id,
      failedAttempts: 0,
    })

    const { id, email, name } = admin

    const expiresInSeconds = 60 * 60 // 1h

    const accessToken = jwt.sign({ id, email, name }, SECRETE_TOKEN, { expiresIn: "1h" })
    const refreshToken = jwt.sign({ id, email, name }, REFRESH_TOKEN, { expiresIn: "7d" })
    return { id, name, email, accessToken: { token: accessToken, expiresIn: expiresInSeconds }, refreshToken, error: false }
  }
}
