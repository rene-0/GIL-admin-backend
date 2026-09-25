import { Message } from "../../../../domain/models/entities/Message"
import { IGetConversations } from "../../../../domain/use-cases/conversation/get-conversations"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetConversationsController implements HttpController {
  constructor(
    private readonly getConversations: IGetConversations,
  ) {}

  async handle(request: GetConversationsController.HttpRequest): Promise<HttpResponse<GetConversationsController.Response>> {
    const { status } = request.query

    const value = request.validated!

    const conversations = await this.getConversations.getConversations(value.status)
    return ok(conversations.map((conversation) => conversation.toJson()))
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
