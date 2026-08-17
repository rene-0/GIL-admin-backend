import { Request } from "express"
import { Message } from "../../../../domain/models/entities/Message"
import { ICanSendMessage } from "../../../../domain/use-cases/can/can-send-message"
import { ISendMessage } from "../../../../domain/use-cases/message/send-message"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { SocketIoHelper } from "../../../helpers/SocketIoHelper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class SendMessageController implements HttpController {
  constructor(
    private readonly sendMessage: ISendMessage,
    private readonly validator: ISchemaValidator,
    private readonly canSendMessage: ICanSendMessage,
  ) {}

  async handle(request: SendMessageController.HttpRequest): Promise<HttpResponse<SendMessageController.Response>> {
    try {
      const { content, conversationId } = request.body
      const adminId = request.admin!.id

      const { isValid, errors } = this.validator.validate({ content, conversationId, adminId })
      if (!isValid) {
        return badRequest(errors)
      }

      const canSend = await this.canSendMessage.canSendMessage({ conversationId })

      if (!canSend) {
        return badRequest("Janela de atendimento fechada. Não é possível enviar mensagens para este contato.")
      }

      const message = await this.sendMessage.sendMessage({
        content,
        adminId,
        conversationId,
      })
      SocketIoHelper.instance.io.emit("new-message", message.toJSON())

      return ok(message.toJSON())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace SendMessageController {
  export type HttpRequest = Request<any, any, Body> & { admin?: Admin }

  type Admin = {
    id: string
    name: string
    email: string
  }

  type Body = {
    content: string
    conversationId: string
  }

  export type Response = {
    id: string
    content: string
    type: string
    from: string
    sender: Message["sender"]
    adminId: string | null
    contactId: string
    createdAt: string
    updatedAt: string
    sentAt: string
  }
}
