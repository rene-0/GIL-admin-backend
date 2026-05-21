import { Request } from "express"
import { Message } from "../../../../domain/models/entities/Message"
import { ICanGetMessages } from "../../../../domain/use-cases/can/can-get-messages"
import { IGetMessages } from "../../../../domain/use-cases/message/get-messages"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class GetMessagesController implements HttpController {
  constructor(
    private readonly canGetMessages: ICanGetMessages,
    private readonly getMessages: IGetMessages,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: GetMessagesController.HttpRequest): Promise<HttpResponse<GetMessagesController.Response>> {
    try {
      const { conversationId, offset, limit } = request.query

      const { isValid, errors } = this.validator.validate({ conversationId, offset, limit })
      if (!isValid) {
        return badRequest(errors)
      }

      const canGet = await this.canGetMessages.canGetMessages({ conversationId })
      if (!canGet) {
        return badRequest([{ message: "Não é possível obter as mensagens deste contato" }])
      }

      const message = await this.getMessages.getMessages({ conversationId, offset: Number(offset), limit: Number(limit) })

      return ok(message)
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetMessagesController {
  export type HttpRequest = Request<any, any, any, Query>

  type Query = {
    conversationId: string
    offset: string
    limit: string
  }

  export type Response = Message[]
}
