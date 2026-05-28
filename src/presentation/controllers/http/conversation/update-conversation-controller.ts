import { Request } from "express"
import { IUpdateConversation } from "../../../../domain/use-cases/conversation/update-conversation"
import { badRequest, notFound, ok, serverError } from "../../../helpers/http-helper"
import { SocketIoHelper } from "../../../helpers/SocketIoHelper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class UpdateConversationController implements HttpController {
  constructor(
    private readonly updateConversation: IUpdateConversation,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: UpdateConversationController.HttpRequest): Promise<HttpResponse<UpdateConversationController.Response>> {
    try {
      const { id } = request.params
      const { mode, adminId, status } = request.body

      const { isValid, errors, value } = this.validator.validate({ id, mode, adminId, status })
      if (!isValid) {
        return badRequest(errors)
      }

      const conversation = await this.updateConversation.updateConversation({
        id: value.id,
        mode: value.mode,
        adminId: value.adminId,
        status: value.status,
      })
      if (!conversation) {
        return notFound("Conversa não encontrada.")
      }

      SocketIoHelper.instance.io.emit("update-conversation", conversation.toJson())

      return ok(conversation.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace UpdateConversationController {
  export type HttpRequest = Request<{ id: string }, any, Body>

  type Body = {
    mode?: "ai" | "agent"
    adminId?: string | null
    status?: "open" | "closed"
  }

  export type Response = {
    id: string
    contactId: string
    adminId: string | null
    status: string
    mode: string
    createdAt: string
    updatedAt: string
    contact: {
      id: string
      name: string
      phoneNumber: string
      createdAt: string
      updatedAt: string
    }
  }
}
