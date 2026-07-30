export interface FindOpeningHourExceptionByIdRepository {
  findOpeningHourExceptionById: (id: number) => Promise<FindOpeningHourExceptionByIdRepository.Response | null>
}

export namespace FindOpeningHourExceptionByIdRepository {
  export type Response = {
    id: number
    startDate: string
    endDate: string
    type: "open" | "closed"
    reason: string
    createdAt: string
    updatedAt: string
    exceptionPeriods: ExceptionPeriod[]
  }

  export type Query = {
    id: number
    startDate: string
    endDate: string
    type: "open" | "closed"
    reason: string
    createdAt: string
    updatedAt: string
    exceptionPeriods: ExceptionPeriod
  }

  type ExceptionPeriod = {
    id: number
    start: string
    end: string
    createdAt: string
    updatedAt: string
    openingHourExceptionId: number
  }
}
