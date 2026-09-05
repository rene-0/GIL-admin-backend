import { Request, Response } from 'express'
import { User } from '../../../../domain/models/entities/User'
import { IAuthentication } from '../../../../domain/use-cases/authentication/authentication'
import { ICanLogin } from '../../../../domain/use-cases/can/can-login'
import { badRequest, ok, serverError, unauthorized } from '../../../helpers/http-helper'
import { HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'
import { ISchemaValidator } from '../../../validation/schema-validator'
import { IGetConfiguration } from '../../../../domain/use-cases/configuration/get-configuration'

export class LoginController implements HttpController {
  constructor(
    private readonly canLogin: ICanLogin,
    private readonly useAuthentication: IAuthentication,
    private readonly getConfiguration: IGetConfiguration,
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
        return unauthorized(new Error('Credenciais inválidas'))
      }

      const configuration = await this.getConfiguration.getConfiguration()

      response.cookie('refreshToken', auth.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      })

      return ok({
        email: auth.email,
        name: auth.name,
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        configuration: configuration?.toJson() || null,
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
    email: User['email']
    name: User['name']
    accessToken: AccessToken
    refreshToken: string
    configuration: {
      id: number
      configuration: {
        deliveryFee: number
        storeStatus: string
        whatsappKey: string
        geminiApiKey: string
        restaurantName: string
        whatsappPhoneId: string
      }
      updatedAt: string
    }
  }
}
