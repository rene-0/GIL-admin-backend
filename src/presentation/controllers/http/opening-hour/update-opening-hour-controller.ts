import { Request } from "express"
import { ICanUpdateOpeningHour } from "../../../../domain/use-cases/can/can-update-opening-hour"
import { IUpdateOpeningHour } from "../../../../domain/use-cases/opening-hour/update-opening-hour"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class UpdateOpeningHourController implements HttpController {
  constructor(
    private readonly updateOpeningHour: IUpdateOpeningHour,
    private readonly canUpdateOpeningHour: ICanUpdateOpeningHour,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: UpdateOpeningHourController.HttpRequest): Promise<HttpResponse<UpdateOpeningHourController.Response>> {
    try {
      const { id } = request.params
      const { enabled, openingPeriods } = request.body
      const { isValid, errors } = this.validator.validate({ id, enabled, openingPeriods })

      if (!isValid) {
        return badRequest(errors)
      }

      const can = await this.canUpdateOpeningHour.canUpdateOpeningHour({ enabled, openingPeriods })
      if (can.error) {
        return badRequest({
          type: can.type,
          message: can.message,
        })
      }

      const openingHour = await this.updateOpeningHour.updateOpeningHour({ id: Number(id), enabled, openingPeriods })
      return ok(openingHour.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace UpdateOpeningHourController {
  export type HttpRequest = Request<Params, any, Body>

  type Params = {
    id: string
  }

  type Body = {
    enabled: boolean
    openingPeriods: Array<{
      start: string
      end: string
    }>
  }

  export type Response = {
    id: number
    enabled: boolean
    name: string
    createdAt: string
    updatedAt: string
    openingPeriods: OpeningPeriod[]
  }

  type OpeningPeriod = {
    id: string
    openingHourId: number
    start: string
    end: string
    createdAt: string
    updatedAt: string
  }
}
