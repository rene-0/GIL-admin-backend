export interface IDeleteOpeningHourException {
  deleteOpeningHourException: (request: IDeleteOpeningHourException.Request) => Promise<IDeleteOpeningHourException.Response>
}

export namespace IDeleteOpeningHourException {
  export type Request = {
    id: number
  }

  export type Response = boolean
}
