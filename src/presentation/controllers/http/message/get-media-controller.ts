import { ApplicationError } from '../../../../domain/errors/application-error'
import { IGetConfiguration } from '../../../../domain/use-cases/configuration/get-configuration'
import { IGetMedia } from '../../../../domain/use-cases/message/get-media'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetMediaController implements HttpController {
  constructor(
    private readonly getConfiguration: IGetConfiguration,
    private readonly getMedia: IGetMedia,
  ) {}

  async handle(request: GetMediaController.HttpRequest): Promise<HttpResponse<GetMediaController.Response>> {
    const configuration = await this.getConfiguration.getConfiguration()
    if (!configuration) {
      throw new ApplicationError('CONFIGURATION_NOT_FOUND', 'The configuration does not exist.')
    }

    const { mediaId } = request.params
    const whatsappKey = configuration.configuration.whatsappKey
    const whatsappPhoneId = configuration.configuration.whatsappPhoneId
    if (!whatsappKey || !whatsappPhoneId) {
      throw new ApplicationError('WHATSAPP_CONFIGURATION_NOT_FOUND', 'The WhatsApp configuration is incomplete.')
    }
    const media = await this.getMedia.getMessages({ whatsappKey, whatsappPhoneId, mediaId })

    return {
      ...ok(media.data),
      headers: {
        'Content-Type': media.mimeType,
      },
    }
  }
}
export namespace GetMediaController {
  export type HttpRequest = Request<Params, any, any, any>

  type Params = {
    mediaId: string
  }

  export type Response = Buffer | string
}
