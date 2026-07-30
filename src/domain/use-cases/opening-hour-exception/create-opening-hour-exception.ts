import { OpeningHourException } from "../../models/entities/OpeningHourException"

export interface ICreateOpeningHourException {
  createOpeningHourException: (request: ICreateOpeningHourException.Request) => Promise<ICreateOpeningHourException.Response>
}

export namespace ICreateOpeningHourException {
  export type ExceptionPeriod = {
    start: string
    end: string
  }

  export type Request = {
    startDate: string
    endDate: string
    type: "open" | "closed"
    reason: string
    exceptionPeriods: ExceptionPeriod[]
  }

  export type Response = OpeningHourException
}
