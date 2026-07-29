import { OpeningHour } from "../../models/entities/OpeningHour"

export interface IGetOpeningHours {
  getOpeningHours: () => Promise<IGetOpeningHours.Response>
}

export namespace IGetOpeningHours {
  export type Response = OpeningHour[]
}
