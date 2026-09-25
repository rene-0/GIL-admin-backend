import dotenv from "dotenv"
dotenv.config()
// I must be imported before any other module that uses environment variables

import http from "http"
import { bullMQManager } from "../infrastructure/db/postgres/helpers/bullmq"
import { RedisClient } from "../infrastructure/db/postgres/helpers/redis"
import { SequelizeHelper } from "../infrastructure/db/postgres/helpers/sequelize-helper"
import { SocketIoHelper } from "../presentation/helpers/SocketIoHelper"

const port = process.env.SERVER_PORT
SequelizeHelper.connect()
  .then(async () => {
    const app = await (await import("./config/express/app")).default()
    const httpServer = http.createServer(app)
    SocketIoHelper.createInstance(httpServer)
    ;(await import("./config/web-socket/config")).default(SocketIoHelper.instance.io)
    ;(await import("./config/queue/attach-consumers")).default()
    await RedisClient.createInstance()
    await bullMQManager.connect()
    httpServer.listen(port)
    console.log(`Server running at http://localhost:${port}`)
  })
  .catch(console.error)
