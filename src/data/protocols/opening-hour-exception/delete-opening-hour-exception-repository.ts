export interface DeleteOpeningHourExceptionRepository {
  deleteOpeningHourException: (request: DeleteOpeningHourExceptionRepository.Request) => Promise<DeleteOpeningHourExceptionRepository.Response>
}

export namespace DeleteOpeningHourExceptionRepository {
  export type Request = {
    id: number
  }

  export type Response = boolean
}
