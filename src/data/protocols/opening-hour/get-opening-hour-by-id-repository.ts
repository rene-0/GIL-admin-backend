export interface GetOpeningHourByIdRepository {
  getOpeningHourById: (id: number) => Promise<GetOpeningHourByIdRepository.Response | null>
}

export namespace GetOpeningHourByIdRepository {
  export type Response = {
    id: number
    name: string
    enabled: boolean
    createdAt: string
    updatedAt: string
  }
}
