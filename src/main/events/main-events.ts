import { DefaultEventsMap, Server } from "socket.io"
import { adaptConnectionEvent } from "../adapters/web-socket/socket-io-connection-event-adapter"
import { webSocketContext } from '../composition/web-socket-context'

export default (server: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>): void => {
  server.on("connection", adaptConnectionEvent(webSocketContext.connection, server))
}
