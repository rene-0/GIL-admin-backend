import { GetMedia } from '../../../../data/use-cases/message/get-media'

export const makeGetMedia = (): GetMedia => {
  return new GetMedia()
}
