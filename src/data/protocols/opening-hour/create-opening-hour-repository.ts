export interface CreateOpeningHourRepository {
  createOpeningHour: (request: CreateOpeningHourRepository.Request) => Promise<CreateOpeningHourRepository.Response | null>
}

export namespace CreateOpeningHourRepository {
  export type Request = {
    name: string
    enabled: boolean
  }

  export type Response = {
    id: number
    name: string
    enabled: boolean
    createdAt: string
    updatedAt: string
  }
}
