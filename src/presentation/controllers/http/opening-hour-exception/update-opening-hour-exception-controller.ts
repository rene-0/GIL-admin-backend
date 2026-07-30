import { Request } from "express"
import { IUpdateOpeningHourException } from "../../../../domain/use-cases/opening-hour-exception/update-opening-hour-exception"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class UpdateOpeningHourExceptionController implements HttpController {
  constructor(
    private readonly updateOpeningHourException: IUpdateOpeningHourException,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: UpdateOpeningHourExceptionController.HttpRequest): Promise<HttpResponse<UpdateOpeningHourExceptionController.Response>> {
    try {
      const { id } = request.params
      const { startDate, endDate, type, reason, exceptionPeriods } = request.body
      const { isValid, errors } = this.validator.validate({ id, startDate, endDate, type, reason, exceptionPeriods })
      if (!isValid) {
        return badRequest(errors)
      }

      const openingHourException = await this.updateOpeningHourException.updateOpeningHourException({
        id: Number(id),
        startDate,
        endDate,
        type,
        reason,
        exceptionPeriods,
      })

      if (!openingHourException) {
        return badRequest([{ message: "OpeningHourException não encontrado." }])
      }

      return ok(openingHourException.toJson())
    } catch (error) {
      return serverError(error)
    }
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
