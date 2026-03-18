import { Request, Response } from "express"
import jwt from "jsonwebtoken"
import { unauthorized } from "../../../presentation/helpers/http-helper"
import { HttpController } from "../../../presentation/protocols/http/http-controller"

type Admin = {
  id: string
  name: string
  email: string
}

export const adaptRoute = (controller: HttpController) => {
  return async (req: Request & { admin?: Admin }, res: Response) => {
    const accessToken = req?.headers["Authorization"] || req?.headers["authorization"]
    let decodedToken
    if (accessToken) {
      const accessTokenWithoutBearer = Array.isArray(accessToken) ? accessToken[0].split(" ")[1] : accessToken.split(" ")[1]
      try {
        decodedToken = jwt.verify(accessTokenWithoutBearer, process.env.SECRETE_TOKEN as string) as Admin
      } catch (error) {
        const response = unauthorized(new Error("Invalid token"))
        res.status(response.statusCode).json(response.body)
        return
      }
    }
    req.admin = decodedToken
    const httpResponse = await controller.handle(req, res)
    res.status(httpResponse.statusCode).json(httpResponse.body)
  }
}
