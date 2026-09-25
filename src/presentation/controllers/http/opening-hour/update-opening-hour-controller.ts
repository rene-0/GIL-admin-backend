import { ICanUpdateOpeningHour } from "../../../../domain/use-cases/can/can-update-opening-hour"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { IUpdateOpeningHour } from "../../../../domain/use-cases/opening-hour/update-opening-hour"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class UpdateOpeningHourController implements HttpController {
  constructor(
    private readonly updateOpeningHour: IUpdateOpeningHour,
    private readonly canUpdateOpeningHour: ICanUpdateOpeningHour,
  ) {}

  async handle(request: UpdateOpeningHourController.HttpRequest): Promise<HttpResponse<UpdateOpeningHourController.Response>> {
    const { id } = request.params
    const { enabled, openingPeriods } = request.body
    const can = await this.canUpdateOpeningHour.canUpdateOpeningHour({ enabled, openingPeriods })
    if (can.error) {
      throw new ApplicationError('INVALID_OPENING_HOURS', can.message, { parameters: { type: can.type } })
    }

    const openingHour = await this.updateOpeningHour.updateOpeningHour({ id: Number(id), enabled, openingPeriods })
    return ok(openingHour.toJson())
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
