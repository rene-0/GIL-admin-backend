import { IGetConversations } from "../../../../domain/use-cases/conversation/get-conversations"
import { ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetConversationsController implements HttpController {
  constructor(private readonly getConversations: IGetConversations) {}

  async handle(): Promise<HttpResponse<GetConversationsController.Response>> {
    try {
      const conversations = await this.getConversations.getConversations()
      return ok(conversations.map((conversation) => conversation.toJson()))
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetConversationsController {
  export type Response = Conversation[]

  type Conversation = {
    id: string
    contactId: string
    adminId: string | null
    status: string
    mode: string
    createdAt: string
    updatedAt: string
  }
}
