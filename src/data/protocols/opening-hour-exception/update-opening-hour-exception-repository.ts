export interface UpdateOpeningHourExceptionRepository {
  updateOpeningHourException: (request: UpdateOpeningHourExceptionRepository.Request) => Promise<UpdateOpeningHourExceptionRepository.Response>
}

export namespace UpdateOpeningHourExceptionRepository {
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

  export type Response = {
    id: number
  }
}
