export interface ICreateOpeningPeriod {
  createOpeningPeriod: (request: ICreateOpeningPeriod.Request) => Promise<ICreateOpeningPeriod.Response>
}

export namespace ICreateOpeningPeriod {
  export type Request = {
    id: string
    openingHourId: number
    start?: string
    end?: string
  }

  export type Response = {
    id: string
    openingHourId: number
    start?: string
    end?: string
    createdAt: string
    updatedAt: string
  }
}
