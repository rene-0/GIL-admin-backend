import { Express, Router } from "express"
import fg from "fast-glob"
import { RouteModule } from '../../routes/route-module'

export default async (app: Express): Promise<void> => {
  const router = Router()
  app.use("/api", router)
  const files = fg.sync("**/*routes.{ts,js}", {
    cwd: `${__dirname}/../../routes`,
    absolute: true,
  })
  files.sort()
  for (const file of files) {
    const createRouteModule = (await import(file)).default as () => RouteModule
    const routeModule = createRouteModule()
    router.use(routeModule.path, routeModule.router)
  }
}
