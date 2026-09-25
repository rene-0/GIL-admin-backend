import { IsAccessTokenValid } from '../../data/use-cases/is-accesstoken-valid'
import { ConnectionController } from '../../presentation/controllers/web-socket/connection-controller'

export const webSocketContext = {
  connection: new ConnectionController(new IsAccessTokenValid()),
}
