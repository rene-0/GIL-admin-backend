import { ApplicationError } from '../../../../domain/errors/application-error'
import { User } from '../../../../domain/models/entities/User'
import { IAuthentication } from '../../../../domain/use-cases/authentication/authentication'
import { ICanLogin } from '../../../../domain/use-cases/can/can-login'
import { IGetConfiguration } from '../../../../domain/use-cases/configuration/get-configuration'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class LoginController implements HttpController {
  constructor(
    private readonly canLogin: ICanLogin,
    private readonly useAuthentication: IAuthentication,
    private readonly getConfiguration: IGetConfiguration,
  ) {}

  async handle(request: Request<any, any, LoginController.Request>): Promise<HttpResponse<any>> {
    const canLogin = await this.canLogin.canLogin(request.body)

    if (canLogin.error) {
      throw new ApplicationError('INVALID_CREDENTIALS', canLogin.message)
    }

    const auth = await this.useAuthentication.authenticate(request.body)

    if (!auth) {
      throw new ApplicationError('INVALID_CREDENTIALS', 'As credenciais informadas são inválidas.')
    }

    const configuration = await this.getConfiguration.getConfiguration()

    return {
      ...ok({
        email: auth.email,
        name: auth.name,
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        configuration: configuration?.toJson() || null,
      }),
      cookies: [
        {
          name: 'refreshToken',
          value: auth.refreshToken,
          options: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
          },
        },
      ],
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
