import { IUpdateConfiguration } from "../../../../domain/use-cases/configuration/update-configuration"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class UpdateConfigurationController implements HttpController {
  constructor(
    private readonly updateConfiguration: IUpdateConfiguration,
  ) {}

  async handle(request: UpdateConfigurationController.HttpRequest): Promise<HttpResponse<UpdateConfigurationController.Response>> {
    const { deliveryFee, geminiApiKey, restaurantName, storeStatus, whatsappKey, whatsappPhoneId } = request.body

    const config = await this.updateConfiguration.updateConfiguration({
      deliveryFee,
      geminiApiKey,
      restaurantName,
      storeStatus,
      whatsappKey,
      whatsappPhoneId,
    })
    return ok(config.toJson())
  }
}

export namespace UpdateConfigurationController {
  export type HttpRequest = Request<any, any, Body>

  type Body = {
    deliveryFee: number
    storeStatus: string
    whatsappKey: string
    geminiApiKey: string
    restaurantName: string
    whatsappPhoneId: string
  }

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
