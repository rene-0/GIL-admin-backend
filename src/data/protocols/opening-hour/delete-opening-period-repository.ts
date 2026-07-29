export interface DeleteOpeningPeriodRepository {
  deleteOpeningPeriod: (request: DeleteOpeningPeriodRepository.Request) => Promise<DeleteOpeningPeriodRepository.Response>
}

export namespace DeleteOpeningPeriodRepository {
  export type Request = { id: string }
  export type Response = boolean
}
