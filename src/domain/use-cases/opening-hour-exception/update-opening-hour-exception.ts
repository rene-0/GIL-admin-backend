import { OpeningHourException } from "../../models/entities/OpeningHourException"

export interface IUpdateOpeningHourException {
  updateOpeningHourException: (request: IUpdateOpeningHourException.Request) => Promise<IUpdateOpeningHourException.Response>
}

export namespace IUpdateOpeningHourException {
  export type ExceptionPeriod = {
    start: string
    end: string
  }

  export type Request = {
    id: number
    startDate: string
    endDate: string
    type: "open" | "closed"
    reason: string
    exceptionPeriods: ExceptionPeriod[]
  }

  export type Response = OpeningHourException
}
