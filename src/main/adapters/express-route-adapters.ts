import { Request, Response } from "express"
import jwt from "jsonwebtoken"
import { Controller } from "../../presentation/protocols/controller"

type User = {
  id: string
  name: string
  email: string
}

export const adaptRoute = (controller: Controller) => {
  return async (req: Request & { user?: User }, res: Response) => {
    const accessToken = req?.headers["Authorization"] || req?.headers["authorization"]
    let decodedToken
    if (accessToken) {
      const accessTokenWithoutBearer = Array.isArray(accessToken) ? accessToken[0].split(" ")[1] : accessToken.split(" ")[1]
      decodedToken = jwt.verify(accessTokenWithoutBearer, process.env.SECRETE_TOKEN as string) as User
    }
    req.user = decodedToken
    const httpResponse = await controller.handle(req, res)
    res.status(httpResponse.statusCode).json(httpResponse.body)
  }
}
