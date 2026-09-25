export interface HttpResponse<T> {
  statusCode: number
  body: T
  headers?: Record<string, string>
  cookies?: Array<{
    name: string
    value: string
    options?: { httpOnly?: boolean; secure?: boolean; sameSite?: boolean | 'lax' | 'strict' | 'none'; maxAge?: number; path?: string }
  }>
}

export interface HttpRequest<Params = Record<string, string>, _ResponseBody = any, Body = unknown, Query = any> {
  params: Params
  body: Body
  query: Query
  headers: Record<string, string | string[] | undefined>
  cookies: Record<string, string>
  auth?: {
    id: string
    email: string
  }
  validated?: Record<string, any>
}
