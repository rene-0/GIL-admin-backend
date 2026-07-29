import { OpeningPeriod } from "../../models/entities/OpeningPeriod"

export interface IGetOpeningPeriods {
  getOpeningPeriods: (request: IGetOpeningPeriods.Request) => Promise<IGetOpeningPeriods.Response>
}

export namespace IGetOpeningPeriods {
  export type Request = {
    openingHourId?: number
  }

  export type Response = OpeningPeriod[]
}
