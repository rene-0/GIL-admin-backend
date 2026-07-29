export interface DeleteOpeningHourRepository {
  deleteOpeningHour: (request: DeleteOpeningHourRepository.Request) => Promise<DeleteOpeningHourRepository.Response>
}

export namespace DeleteOpeningHourRepository {
  export type Request = { id: number }
  export type Response = boolean
}
