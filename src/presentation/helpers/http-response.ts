import { HttpResponse } from '../protocols/http/http'

export const ok = <T>(body: T): HttpResponse<T> => ({ statusCode: 200, body })
export const noContent = (): HttpResponse<undefined> => ({ statusCode: 204, body: undefined })
