import { Request, Response } from "express"
import { HttpResponse } from "./http"

export interface HttpController {
  handle: (request: Request, response: Response) => Promise<HttpResponse<any>>
}
