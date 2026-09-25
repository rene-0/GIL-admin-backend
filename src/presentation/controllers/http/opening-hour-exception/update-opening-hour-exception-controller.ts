import { ApplicationError } from '../../../../domain/errors/application-error'
import { IUpdateOpeningHourException } from '../../../../domain/use-cases/opening-hour-exception/update-opening-hour-exception'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class UpdateOpeningHourExceptionController implements HttpController {
  constructor(private readonly updateOpeningHourException: IUpdateOpeningHourException) {}

  async handle(request: UpdateOpeningHourExceptionController.HttpRequest): Promise<HttpResponse<UpdateOpeningHourExceptionController.Response>> {
    const { id } = request.params
    const { startDate, endDate, type, reason, exceptionPeriods } = request.body

    const openingHourException = await this.updateOpeningHourException.updateOpeningHourException({
      id: Number(id),
      startDate,
      endDate,
      type,
      reason,
      exceptionPeriods,
    })

    if (!openingHourException) {
      throw new ApplicationError('OPENING_HOUR_EXCEPTION_NOT_FOUND', 'The opening hour exception does not exist.')
    }

    return ok(openingHourException.toJson())
  }
}

export namespace UpdateOpeningHourExceptionController {
  export type HttpRequest = Request<Params, any, Body>

  type Params = {
    id: string
  }

  type Body = {
    startDate: string
    endDate: string
    type: 'open' | 'closed'
    reason: string
    exceptionPeriods: Array<{
      start: string
      end: string
    }>
  }

  export type Response = {
    id: number
    startDate: string
    endDate: string
    type: 'open' | 'closed'
    reason: string
    createdAt: string
    updatedAt: string
    exceptionPeriods: Array<{
      id: number
      start: string
      end: string
      createdAt: string
      updatedAt: string
      openingHourExceptionId: number
    }>
  }
}
