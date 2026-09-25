import { User } from "../../../../domain/models/entities/User"
import { ApplicationError } from "../../../../domain/errors/application-error"
import { IRefreshToken } from "../../../../domain/use-cases/authentication/refresh-token"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class RefreshTokenController implements HttpController {
  constructor(private readonly refreshToken: IRefreshToken) {}
  async handle(request: Request): Promise<HttpResponse<any>> {
    const refreshToken = request.cookies?.refreshToken

    if (!refreshToken) {
      throw new ApplicationError('AUTHENTICATION_REQUIRED', 'O token de renovação não foi informado.')
    }

    const auth = await this.refreshToken.refreshToken({ refreshToken })

    if (!auth) {
      throw new ApplicationError('INVALID_REFRESH_TOKEN', 'O token de renovação é inválido.')
    }

    return ok(auth)
  }
}

export namespace RefreshTokenController {
  type AccessToken = {
    token: string
    expiresIn: number
  }

  export type Response = {
    email: User["email"]
    name: User["name"]
    phoneNumber: User["phoneNumber"]
    accessToken: AccessToken
  }
}
