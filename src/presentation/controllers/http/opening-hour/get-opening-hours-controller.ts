import { IGetOpeningHours } from "../../../../domain/use-cases/opening-hour/get-opening-hours"
import { ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetOpeningHoursController implements HttpController {
  constructor(private readonly getOpeningHours: IGetOpeningHours) {}

  async handle(): Promise<HttpResponse<GetOpeningHoursController.Response>> {
    try {
      const openingHours = await this.getOpeningHours.getOpeningHours()
      return ok(openingHours.map((oh) => oh.toJson()))
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetOpeningHoursController {
  export type Response = OpeningHour[]

  type OpeningHour = {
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
