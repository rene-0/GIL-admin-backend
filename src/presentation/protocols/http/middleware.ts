export interface Middleware<T = unknown> {
  handle: (httpRequest: any) => Promise<T>
}
