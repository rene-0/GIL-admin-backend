import { IGetConfiguration } from "../../../../domain/use-cases/configuration/get-configuration"
import { notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetConfigurationController implements HttpController {
  constructor(private readonly getConfiguration: IGetConfiguration) {}

  async handle(): Promise<HttpResponse<GetConfigurationController.Response>> {
    try {
      const configuration = await this.getConfiguration.getConfiguration()
      if (!configuration) {
        return notFound("Configuração não encontrada.")
      }

      return ok(configuration.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetConfigurationController {
  export type Response = {
    id: number
    configuration: {
      deliveryFee: number
      storeStatus: string
      whatsappKey: string
      geminiApiKey: string
      restaurantName: string
      whatsappPhoneId: string
      whatsappAccountId: string
    }
    updatedAt: string
  }
}
