import { ApplicationErrorCode } from './application-error-code'

export type ErrorParameter = string | number | boolean | null

export type ErrorIssue = {
  code?: string
  path?: string
  message?: string
  parameters?: Record<string, ErrorParameter>
}

export class ApplicationError extends Error {
  readonly name = 'ApplicationError'

  constructor(
    readonly code: ApplicationErrorCode,
    description: string,
    readonly options: {
      parameters?: Record<string, ErrorParameter>
      issues?: ErrorIssue[]
      cause?: unknown
    } = {},
  ) {
    super(description, { cause: options.cause })
  }
}
