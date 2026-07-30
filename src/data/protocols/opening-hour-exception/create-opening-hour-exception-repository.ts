export interface CreateOpeningHourExceptionRepository {
  createOpeningHourException: (request: CreateOpeningHourExceptionRepository.Request) => Promise<CreateOpeningHourExceptionRepository.Response>
}

export namespace CreateOpeningHourExceptionRepository {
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

  export type Response = {
    id: number
  }
}
