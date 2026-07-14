import { Configuration } from "../../models/entities/Configuration"

export interface IGetConfiguration {
  getConfiguration: () => Promise<IGetConfiguration.Response>
}

export namespace IGetConfiguration {
  export type Response = Configuration | null
}
