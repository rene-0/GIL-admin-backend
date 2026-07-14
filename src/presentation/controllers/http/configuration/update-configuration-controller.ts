import { Request } from "express"
import { IUpdateConfiguration } from "../../../../domain/use-cases/configuration/update-configuration"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class UpdateConfigurationController implements HttpController {
  constructor(
    private readonly updateConfiguration: IUpdateConfiguration,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: UpdateConfigurationController.HttpRequest): Promise<HttpResponse<UpdateConfigurationController.Response>> {
    try {
      const { deliveryFee, geminiApiKey, restaurantName, storeStatus, whatsappAccountId, whatsappKey, whatsappPhoneId } = request.body
      const { isValid, errors } = this.validator.validate({
        deliveryFee,
        geminiApiKey,
        restaurantName,
        storeStatus,
        whatsappAccountId,
        whatsappKey,
        whatsappPhoneId,
      })
      if (!isValid) {
        return badRequest(errors)
      }

      const config = await this.updateConfiguration.updateConfiguration({
        deliveryFee,
        geminiApiKey,
        restaurantName,
        storeStatus,
        whatsappAccountId,
        whatsappKey,
        whatsappPhoneId,
      })
      return ok(config.toJson())
    } catch (error) {
      return serverError(error)
    }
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
    whatsappAccountId: string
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
      whatsappAccountId: string
    }
    updatedAt: string
  }
}
