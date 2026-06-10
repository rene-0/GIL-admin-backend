import fg from "fast-glob"
import { DefaultEventsMap, Server } from "socket.io"

export default (server: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>): void => {
  const files = fg.sync("**/*events.{ts,js}", {
    cwd: `${__dirname}/../../events`,
    absolute: true,
  })
  files.map(async (file) => {
    ;(await import(file)).default(server)
  })
}
