import { IGetMedia } from '../../../domain/use-cases/message/get-media'
import { WhatsappClient } from '../../../infrastructure/db/postgres/helpers/whatsapp-client'

export class GetMedia implements IGetMedia {
  constructor() {}
  async getMessages({ whatsappKey, whatsappPhoneId, mediaId }: IGetMedia.Request): Promise<IGetMedia.Response> {
    const media = await new WhatsappClient(whatsappKey, whatsappPhoneId).downloadMediaFile(mediaId)
    return media
  }
}
