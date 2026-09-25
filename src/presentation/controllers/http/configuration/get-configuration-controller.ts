import { IGetConfiguration } from "../../../../domain/use-cases/configuration/get-configuration"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetConfigurationController implements HttpController {
  constructor(private readonly getConfiguration: IGetConfiguration) {}

  async handle(): Promise<HttpResponse<GetConfigurationController.Response>> {
    const configuration = await this.getConfiguration.getConfiguration()
    if (!configuration) {
        throw new ApplicationError('CONFIGURATION_NOT_FOUND', 'The configuration does not exist.')
    }

    return ok(configuration.toJson())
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
    }
    updatedAt: string
  }
}
