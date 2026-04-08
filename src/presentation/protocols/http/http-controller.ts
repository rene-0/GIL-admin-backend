import { Request, Response } from "express"
import { HttpResponse } from "./http"

export interface HttpController {
  handle: (request: Request<any, any, any, any, any>, response: Response) => Promise<HttpResponse<any>>
}
