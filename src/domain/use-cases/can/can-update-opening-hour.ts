export interface ICanUpdateOpeningHour {
  canUpdateOpeningHour(request: ICanUpdateOpeningHour.Request): Promise<ICanUpdateOpeningHour.Response>
}

export namespace ICanUpdateOpeningHour {
  export type Request = {
    enabled: boolean
    openingPeriods: Array<{
      start: string
      end: string
    }>
  }

  export type Response = Valid | Error

  type Valid = {
    error: false
  }

  type Error = {
    error: true
    type: string
    message: string
  }
}
