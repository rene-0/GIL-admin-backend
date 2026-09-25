import { ApplicationError } from '../../../../domain/errors/application-error'
import { HttpRequest, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class WhatsappWebhookChallengeController implements HttpController {
  async handle(request: HttpRequest<any, any, any, Record<string, unknown>>): Promise<HttpResponse<unknown>> {
    const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = request.query
    if (mode === 'subscribe' && token === process.env.WB_VERIFICATION_TOKEN) {
      console.log('WEBHOOK VERIFIED')
      return { statusCode: 200, body: challenge }
    }
    throw new ApplicationError('FORBIDDEN', 'O token de verificação do webhook do WhatsApp é inválido.')
  }
}
