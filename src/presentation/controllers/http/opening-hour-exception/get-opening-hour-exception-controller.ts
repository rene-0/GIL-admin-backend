import { Request } from "express"
import { IGetOpeningHourExceptions } from "../../../../domain/use-cases/opening-hour-exception/get-opening-hour-exception"
import { ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetOpeningHourExceptionsController implements HttpController {
  constructor(private readonly getOpeningHourExceptions: IGetOpeningHourExceptions) {}

  async handle(): Promise<HttpResponse<GetOpeningHourExceptionsController.Response>> {
    try {
      const openingHourExceptions = await this.getOpeningHourExceptions.getOpeningHourExceptions()
      return ok(openingHourExceptions.map((exception) => exception.toJson()))
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetOpeningHourExceptionsController {
  export type HttpRequest = Request<any, any, any, {}>

  export type Response = OpeningHourException[]

  type OpeningHourException = {
    id: number
    startDate: string
    endDate: string
    type: "open" | "closed"
    reason: string
    createdAt: string
    updatedAt: string
    exceptionPeriods: OpeningHourExceptionPeriod[]
  }

  type OpeningHourExceptionPeriod = {
    id: number
    start: string
    end: string
    createdAt: string
    updatedAt: string
  }
}
