import { Request } from 'express'
import { IGetConfiguration } from '../../../../domain/use-cases/configuration/get-configuration'
import { ok, notFound, serverError } from '../../../helpers/http-helper'
import { HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'
import { IGetMedia } from '../../../../domain/use-cases/message/get-media'

export class GetMediaController implements HttpController {
  constructor(
    private readonly getConfiguration: IGetConfiguration,
    private readonly getMedia: IGetMedia,
  ) {}

  async handle(request: GetMediaController.HttpRequest): Promise<HttpResponse<GetMediaController.Response>> {
    try {
      const configuration = await this.getConfiguration.getConfiguration()
      if (!configuration) {
        return notFound('Configuração não encontrada.')
      }

      const { mediaId } = request.params
      const whatsappKey = configuration.configuration.whatsappKey
      const whatsappPhoneId = configuration.configuration.whatsappPhoneId
      if (!whatsappKey || !whatsappPhoneId) {
        return notFound('Configuração do WhatsApp não encontrada.')
      }
      const media = await this.getMedia.getMessages({ whatsappKey, whatsappPhoneId, mediaId })

      return {
        ...ok(media.data),
        headers: {
          'Content-Type': media.mimeType,
        },
      }
    } catch (error) {
      return serverError(error)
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
