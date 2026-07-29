import { OpeningHour } from "../../models/entities/OpeningHour"

export interface ICreateOpeningHour {
  createOpeningHour(request: ICreateOpeningHour.Request): Promise<ICreateOpeningHour.Response>
}

export namespace ICreateOpeningHour {
  export type Request = {
    name: string
    enabled: boolean
  }

  export type Response = OpeningHour
}
