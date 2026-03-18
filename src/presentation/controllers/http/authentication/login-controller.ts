import { Request, Response } from "express"
import { User } from "../../../../domain/models/entities/User"
import { IAuthentication } from "../../../../domain/use-cases/authentication/authentication"
import { ok, serverError, unauthorized } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class LoginController implements HttpController {
  constructor(private readonly useAuthentication: IAuthentication) {}
  async handle(request: Request<any, any, LoginController.Request>, response: Response): Promise<HttpResponse<any>> {
    try {
      const auth = await this.useAuthentication.authenticate(request.body)

      if (!auth) {
        return unauthorized(new Error("Invalid credentials"))
      }

      response.cookie("refreshToken", auth.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      })

      return ok(auth)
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
  }
}
