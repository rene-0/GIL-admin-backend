export interface UpdateOpeningHourRepository {
  updateOpeningHour: (request: UpdateOpeningHourRepository.Request) => Promise<UpdateOpeningHourRepository.Response | null>
}

export namespace UpdateOpeningHourRepository {
  export type Request = {
    id: number
    enabled: boolean
    openingPeriods: OpeningPeriod[]
  }

  type OpeningPeriod = {
    start: string
    end: string
  }

  export type Response = {
    id: number
  }
}
