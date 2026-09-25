import { HttpRequest, HttpResponse } from './http'

export interface HttpController {
  handle: (request: HttpRequest<any, any, any>) => Promise<HttpResponse<any>>
}
