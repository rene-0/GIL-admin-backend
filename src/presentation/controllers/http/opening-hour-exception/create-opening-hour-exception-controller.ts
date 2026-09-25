import { ICreateOpeningHourException } from "../../../../domain/use-cases/opening-hour-exception/create-opening-hour-exception"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class CreateOpeningHourExceptionController implements HttpController {
  constructor(
    private readonly createOpeningHourException: ICreateOpeningHourException,
  ) {}

  async handle(request: CreateOpeningHourExceptionController.HttpRequest): Promise<HttpResponse<CreateOpeningHourExceptionController.Response>> {
    const { startDate, endDate, type, reason, exceptionPeriods } = request.body

    const openingHourException = await this.createOpeningHourException.createOpeningHourException({
      startDate,
      endDate,
      type,
      reason,
      exceptionPeriods,
    })

    return ok(openingHourException.toJson())
  }
}

export namespace CreateOpeningHourExceptionController {
  export type HttpRequest = Request<any, any, Body>

  type Body = {
    startDate: string
    endDate: string
    type: "open" | "closed"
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
    type: "open" | "closed"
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
