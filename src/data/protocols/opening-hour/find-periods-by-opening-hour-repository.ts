export interface FindByOpeningHourIdRepository {
  findByOpeningHourId: (openingHourId: number) => Promise<FindByOpeningHourIdRepository.Response[]>
}

export namespace FindByOpeningHourIdRepository {
  export type Response = {
    id: string
    openingHourId: number
    start: string
    end: string
  }
}
