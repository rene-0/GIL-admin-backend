import { OpeningHour } from "../../models/entities/OpeningHour"

export interface IUpdateOpeningHour {
  updateOpeningHour(request: IUpdateOpeningHour.Request): Promise<IUpdateOpeningHour.Response>
}

export namespace IUpdateOpeningHour {
  export type Request = {
    id: number
    enabled: boolean
    openingPeriods: OpeningPeriod[]
  }

  type OpeningPeriod = {
    start: string
    end: string
  }

  export type Response = OpeningHour
}
