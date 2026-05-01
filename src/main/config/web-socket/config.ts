import fg from "fast-glob"
import { DefaultEventsMap, Server } from "socket.io"

export default (server: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>): void => {
  fg.sync("**/src/main/events/**events.ts").map(async (file) => {
    ;(await import(`../../../../${file}`)).default(server)
  })
}
