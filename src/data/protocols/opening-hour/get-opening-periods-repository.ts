export interface GetOpeningPeriodsRepository {
  getOpeningPeriods: (request: GetOpeningPeriodsRepository.Request) => Promise<GetOpeningPeriodsRepository.Response[]>
}

export namespace GetOpeningPeriodsRepository {
  export type Request = {
    openingHourId?: number
  }

  export type Response = {
    id: string
    openingHourId: number
    start?: string | null
    end?: string | null
    createdAt: string
    updatedAt: string
  }
}
