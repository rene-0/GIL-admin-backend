import { Server, Socket } from "socket.io"
import { DefaultEventsMap } from "socket.io/dist/typed-events"
import { EventController } from "../../../presentation/protocols/event/event-controller"

export const adaptConnectionEvent = (controller: EventController, server: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>) => {
  return async (socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>) => {
    const response = await controller.handle(server, socket)
    if (!response) {
      console.log("Connection rejected: ", socket.id)
      return socket.disconnect()
    }
  }
}
