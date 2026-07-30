import { OpeningHourException } from "../../models/entities/OpeningHourException"

export interface IGetOpeningHourExceptions {
  getOpeningHourExceptions: () => Promise<IGetOpeningHourExceptions.Response>
}

export namespace IGetOpeningHourExceptions {
  export type Response = OpeningHourException[]
}
