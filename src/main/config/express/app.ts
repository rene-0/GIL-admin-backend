import express from "express"
import setUpMiddleWares from "./express-middlewares"
import setUpRoutes from "./routes"
import { expressErrorHandler } from '../../adapters/express/express-error-handler'

export default async () => {
  const app = express()
  setUpMiddleWares(app)
  await setUpRoutes(app)
  app.use(expressErrorHandler)
  return app
}
