import { DefaultEventsMap, Server } from "socket.io"
import { adaptConnectionEvent } from "../adapters/web-socket/socket-io-connection-event-adapter"
import { makeConnectionController } from "../factories/controllers/web-socket/connection-controller-factory"

export default (server: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>): void => {
  server.on("connection", adaptConnectionEvent(makeConnectionController(), server))
}
