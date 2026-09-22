export interface HttpResponse<T> {
  statusCode: number
  body: T
  headers?: Record<string, string>
}
