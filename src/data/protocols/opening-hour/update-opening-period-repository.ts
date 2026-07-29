export interface UpdateOpeningPeriodRepository {
  updateOpeningPeriod: (request: UpdateOpeningPeriodRepository.Request) => Promise<UpdateOpeningPeriodRepository.Response | null>
}

export namespace UpdateOpeningPeriodRepository {
  export type Request = {
    id: string
    start?: string | null
    end?: string | null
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
