import { Request, Response } from "express"
import { User } from "../../../../domain/models/entities/User"
import { IAuthentication } from "../../../../domain/use-cases/authentication/authentication"
import { ICanLogin } from "../../../../domain/use-cases/can/can-login"
import { badRequest, ok, serverError, unauthorized } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class LoginController implements HttpController {
  constructor(
    private readonly canLogin: ICanLogin,
    private readonly useAuthentication: IAuthentication,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: Request<any, any, LoginController.Request>, response: Response): Promise<HttpResponse<any>> {
    try {
      const { isValid, errors } = this.validator.validate(request.body)
      if (!isValid) {
        return badRequest(errors)
      }

      const canLogin = await this.canLogin.canLogin(request.body)

      if (canLogin.error) {
        return unauthorized(new Error(canLogin.message))
      }

      const auth = await this.useAuthentication.authenticate(request.body)

      if (!auth) {
        return unauthorized(new Error("Credenciais inválidas"))
      }

      response.cookie("refreshToken", auth.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      })

      return ok({
        email: auth.email,
        name: auth.name,
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
      })
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace LoginController {
  export type Request = {
    email: string
    password: string
  }

  type AccessToken = {
    token: string
    expiresIn: number
  }

  export type Response = {
    email: User["email"]
    name: User["name"]
    accessToken: AccessToken
    refreshToken: string
  }
}
