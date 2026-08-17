import { Request } from "express"
import { Message } from "../../../../domain/models/entities/Message"
import { IGetConversations } from "../../../../domain/use-cases/conversation/get-conversations"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class GetConversationsController implements HttpController {
  constructor(
    private readonly getConversations: IGetConversations,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: GetConversationsController.HttpRequest): Promise<HttpResponse<GetConversationsController.Response>> {
    try {
      const { status } = request.query

      const { isValid, errors, value } = this.validator.validate({ status })
      if (!isValid) {
        return badRequest(errors)
      }

      const conversations = await this.getConversations.getConversations(value.status)
      return ok(conversations.map((conversation) => conversation.toJson()))
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetConversationsController {
  export type HttpRequest = Request<any, any, any, Query>

  export type Response = Conversation[]

  type Query = {
    status?: "open" | "closed"
  }

  type Conversation = {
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
    message?: {
      id: string
      content: string
      type: string
      from: string
      contactId: string
      adminId: string | null
      conversationId: string
      sender: Message["sender"]
      createdAt: string
      updatedAt: string
    }
  }
}
