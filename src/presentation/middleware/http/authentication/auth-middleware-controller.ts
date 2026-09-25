import { ApplicationError } from '../../../../domain/errors/application-error'
import { IDoesAccountExists } from '../../../../domain/use-cases/authentication/does-account-exists'
import { IIsAccessTokenValid } from '../../../../domain/use-cases/authentication/is-accesstoken-valid.ts'
import { Middleware } from '../../../protocols/http/middleware'

type AuthenticatedAdmin = { id: string; email: string }

export class AuthMiddlewareController implements Middleware<AuthenticatedAdmin> {
  constructor(
    private readonly doesAccountExists: IDoesAccountExists,
    private readonly isAccessTokenValid: IIsAccessTokenValid,
  ) {}

  async handle({ accessToken }: { accessToken?: string }): Promise<AuthenticatedAdmin> {
    if (!accessToken) {
      throw new ApplicationError('AUTHENTICATION_REQUIRED', 'É necessário informar um token de acesso.')
    }
    const admin = await this.isAccessTokenValid.isAccessTokenValid({ accessToken })
    if (!admin) {
      throw new ApplicationError('AUTHENTICATION_REQUIRED', 'O token de acesso é inválido.')
    }
    const accountExists = await this.doesAccountExists.doesAccountExists({ email: admin.email })
    if (!accountExists) {
      throw new ApplicationError('AUTHENTICATION_REQUIRED', 'A conta autenticada não existe.')
    }
    return admin
  }
}
