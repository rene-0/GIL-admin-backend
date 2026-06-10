import { Express, Router } from "express"
import fg from "fast-glob"

export default (app: Express): void => {
  const router = Router()
  app.use("/api", router)
  const files = fg.sync("**/*routes.{ts,js}", {
    cwd: `${__dirname}/../../routes`,
    absolute: true,
  })
  files.map(async (file) => {
    ;(await import(file)).default(router)
  })
}
