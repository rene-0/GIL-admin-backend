import { IDoesAccountExists } from "../../../../domain/use-cases/authentication/does-account-exists"
import { IIsAccessTokenValid } from "../../../../domain/use-cases/authentication/is-accesstoken-valid.ts"
import { ok, serverError, unauthorized } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { Middleware } from "../../../protocols/http/middleware"

export class AuthMiddlewareController implements Middleware {
  constructor(
    private readonly doesAccountExists: IDoesAccountExists,
    private readonly isAccessTokenValid: IIsAccessTokenValid,
  ) {}

  async handle(httpRequest: AuthMiddlewareController.Request): Promise<HttpResponse<any>> {
    try {
      const { accessToken } = httpRequest

      if (!accessToken) {
        return unauthorized(new Error("Access denied"))
      }
      const isAccessTokenValid = await this.isAccessTokenValid.isAccessTokenValid({ accessToken })

      if (!isAccessTokenValid) {
        return unauthorized(new Error("Access denied"))
      }

      const accountExists = await this.doesAccountExists.doesAccountExists({ email: isAccessTokenValid.email })

      if (!accountExists) {
        return unauthorized(new Error("Access denied"))
      }

      return ok({})
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace AuthMiddlewareController {
  export type Request = {
    accessToken: string
  }
}
