export interface FindOpeningHourByNameRepository {
  findOpeningHourByName: (name: string) => Promise<FindOpeningHourByNameRepository.Response | null>
}

export namespace FindOpeningHourByNameRepository {
  export type Response = {
    id: number
    name: string
    enabled: boolean
    createdAt: string
    updatedAt: string
  }
}
