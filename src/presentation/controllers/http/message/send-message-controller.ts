import { Request } from "express"
import { Message } from "../../../../domain/models/entities/Message"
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
  ) {}

  async handle(request: SendMessageController.HttpRequest): Promise<HttpResponse<SendMessageController.Response>> {
    try {
      const { content, contactId } = request.body
      const adminId = request.admin?.id

      const { isValid, errors } = this.validator.validate({ content, contactId, userId: adminId })
      if (!isValid) {
        return badRequest(errors)
      }

      const message = await this.sendMessage.sendMessage({
        content,
        adminId,
        contactId,
      })
      SocketIoHelper.instance.io.emit("new-message", message)

      return ok(message)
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
    contactId: string
  }

  export type Response = Message & {
    sender: "agent"
    type: "text"
  }
}
