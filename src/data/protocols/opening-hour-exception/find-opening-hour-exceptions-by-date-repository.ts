export interface FindOpeningHourExceptionsByDateRepository {
  findOpeningHourExceptionsByDate(
    request: FindOpeningHourExceptionsByDateRepository.Request,
  ): Promise<FindOpeningHourExceptionsByDateRepository.Response>
}

export namespace FindOpeningHourExceptionsByDateRepository {
  export type Request = {
    date: string
    time: string
  }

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
