export interface FindOpeningPeriodByIdRepository {
  findById: (id: string) => Promise<FindOpeningPeriodByIdRepository.Response | null>
}

export namespace FindOpeningPeriodByIdRepository {
  export type Response = { id: string; openingHourId: number; start?: string | null; end?: string | null }
}
