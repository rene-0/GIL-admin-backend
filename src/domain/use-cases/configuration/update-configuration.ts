import { Configuration } from "../../models/entities/Configuration"

export interface IUpdateConfiguration {
  updateConfiguration: (request: IUpdateConfiguration.Request) => Promise<IUpdateConfiguration.Response>
}

export namespace IUpdateConfiguration {
  export type Request = {
    deliveryFee: number
    storeStatus: string
    whatsappKey: string
    geminiApiKey: string
    restaurantName: string
    whatsappPhoneId: string
    whatsappAccountId: string
  }

  export type Response = Configuration
}
