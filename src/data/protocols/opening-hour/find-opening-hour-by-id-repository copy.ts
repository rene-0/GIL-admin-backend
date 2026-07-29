export interface FindOpeningHourByIdRepository {
  findOpeningHourById: (id: number) => Promise<FindOpeningHourByIdRepository.Response | null>
}

export namespace FindOpeningHourByIdRepository {
  export type Response = {
    id: number
    name: string
    enabled: boolean
    createdAt: string
    updatedAt: string
    openingPeriods: OpeningPeriods[]
  }

  export type Query = {
    id: number
    name: string
    enabled: boolean
    createdAt: string
    updatedAt: string
    openingPeriods: OpeningPeriods
  }

  type OpeningPeriods = {
    id: string
    openingHourId: number
    start: string
    end: string
    createdAt: string
    updatedAt: string
  }
}
