export interface CreateOpeningPeriodRepository {
  createOpeningPeriod: (request: CreateOpeningPeriodRepository.Request) => Promise<CreateOpeningPeriodRepository.Response | null>
}

export namespace CreateOpeningPeriodRepository {
  export type Request = {
    id: string
    openingHourId: number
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
