export interface GetOpeningHoursRepository {
  getOpeningHours: () => Promise<GetOpeningHoursRepository.Response[]>
}

export namespace GetOpeningHoursRepository {
  export type Response = {
    id: number
    enabled: boolean
    name: string
    createdAt: string
    updatedAt: string
    openingPeriods: OpeningPeriod[]
  }

  export type OpeningPeriod = {
    id: string
    openingHourId: number
    start: string
    end: string
    createdAt: string
    updatedAt: string
  }

  export namespace Query {
    export type Response = {
      id: number
      enabled: boolean
      name: string
      createdAt: string
      updatedAt: string
      period: OpeningPeriod
    }
  }
}
