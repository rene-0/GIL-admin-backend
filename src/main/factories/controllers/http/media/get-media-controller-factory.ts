import { GetMediaController } from '../../../../../presentation/controllers/http/message/get-media-controller'
import { makeGetConfiguration } from '../../../usecases/configuration/get-configuration-factory'
import { makeGetMedia } from '../../../usecases/message/get-media-factory'

export const makeGetMediaController = (): GetMediaController => {
  return new GetMediaController(makeGetConfiguration(), makeGetMedia())
}
