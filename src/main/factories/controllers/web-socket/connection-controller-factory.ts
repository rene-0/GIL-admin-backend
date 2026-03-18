import { ConnectionController } from "../../../../presentation/controllers/web-socket/connection-controller"
import { makeIsAccessTokenValid } from "../../usecases/authentication/is-access-token-valid-factory"

export const makeConnectionController = (): ConnectionController => {
  return new ConnectionController(makeIsAccessTokenValid())
}
