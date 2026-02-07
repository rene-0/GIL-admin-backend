import jwt, { JwtPayload } from "jsonwebtoken"
import { Admin } from "../../domain/models/entities/Admin"
import { IRefreshToken } from "../../domain/use-cases/authentication/refresh-token"
import { GetUserByIdRepository } from "../protocols/user/get-user-by-id"

type JWTPayload = {
  id: Admin["id"]
  email: Admin["email"]
  name: Admin["name"]
  iat: number
  exp: number
}

export class RefreshToken implements IRefreshToken {
  constructor(readonly userRepository: GetUserByIdRepository) {}
  async refreshToken(request: IRefreshToken.Request): Promise<IRefreshToken.Response> {
    const expiresInSeconds = 60 * 60 // 1h
    let tokenPayload: JwtPayload
    jwt.verify(request.refreshToken, process.env.REFRESH_TOKEN, async (err, JWTPayload: JWTPayload) => {
      if (err) {
        JWTPayload = null
      }
      tokenPayload = JWTPayload
    })

    if (!tokenPayload) {
      return null
    }

    const user = await this.userRepository.getUserById({ id: tokenPayload.id })

    if (!user) {
      return null
    }

    const accessToken = jwt.sign(user, process.env.SECRETE_TOKEN, { expiresIn: "1h" })

    if (!accessToken) {
      return null
    }

    return { ...user, accessToken: { token: accessToken, expiresIn: expiresInSeconds } }
  }
}
