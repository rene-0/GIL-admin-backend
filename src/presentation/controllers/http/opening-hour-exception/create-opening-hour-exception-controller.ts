import { Request } from "express"
import { ICreateOpeningHourException } from "../../../../domain/use-cases/opening-hour-exception/create-opening-hour-exception"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class CreateOpeningHourExceptionController implements HttpController {
  constructor(
    private readonly createOpeningHourException: ICreateOpeningHourException,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: CreateOpeningHourExceptionController.HttpRequest): Promise<HttpResponse<CreateOpeningHourExceptionController.Response>> {
    try {
      const { startDate, endDate, type, reason, exceptionPeriods } = request.body
      const { isValid, errors } = this.validator.validate({ startDate, endDate, type, reason, exceptionPeriods })
      if (!isValid) {
        return badRequest(errors)
      }

      const openingHourException = await this.createOpeningHourException.createOpeningHourException({
        startDate,
        endDate,
        type,
        reason,
        exceptionPeriods,
      })

      return ok(openingHourException.toJson())
    } catch (error) {
      return serverError(error)
    }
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
