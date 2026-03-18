import { Server, Socket } from "socket.io"
import { IIsAccessTokenValid } from "../../../domain/use-cases/authentication/is-accesstoken-valid.ts"
import { EventController } from "../../protocols/event/event-controller"

export class ConnectionController implements EventController {
  constructor(private readonly isAccessTokenValid: IIsAccessTokenValid) {}

  async handle(server: Server, socket: Socket): Promise<any> {
    try {
      const {
        accessToken: { token },
      } = socket.handshake.auth
      const admin = await this.isAccessTokenValid.isAccessTokenValid({ accessToken: token })
      await socket.join(`user/${admin.id}`)
      return true
    } catch (error) {
      return false
    }
  }
}
