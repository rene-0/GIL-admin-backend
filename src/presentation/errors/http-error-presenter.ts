import { ApplicationError } from '../../domain/errors/application-error'
import { httpErrorCatalog, PublicErrorCode } from './http-error-catalog'

export const presentHttpError = (error: any) => {
  const isPublic = error instanceof ApplicationError && error.code in httpErrorCatalog
  if (!isPublic) {
    return {
      statusCode: 500,
      body: {
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Ocorreu um erro inesperado. Tente novamente.',
          ...(process.env.NODE_ENV === 'development' && { description: error?.message }),
        },
      },
    }
  }

  const definition = httpErrorCatalog[error.code as PublicErrorCode]
  return {
    statusCode: definition.statusCode,
    body: {
      error: {
        code: error.code,
        message: definition.message,
        ...(error.options.parameters && { parameters: error.options.parameters }),
        ...(error.options.issues?.length && { issues: error.options.issues }),
        ...(process.env.NODE_ENV === 'development' && { description: error.message }),
      },
    },
  }
}
