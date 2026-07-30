export interface GetOpeningHourExceptionsRepository {
  getOpeningHourExceptions(): Promise<GetOpeningHourExceptionsRepository.Response>
}

export namespace GetOpeningHourExceptionsRepository {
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

  export type Query = {
    id: number
    startDate: string
    endDate: string
    type: "open" | "closed"
    reason: string
    createdAt: string
    updatedAt: string
    exceptionPeriods: OpeningHourExceptionPeriod
  }

  type OpeningHourExceptionPeriod = {
    id: number
    start: string
    end: string
    createdAt: string
    updatedAt: string
    openingHourExceptionId: number
  }
}
