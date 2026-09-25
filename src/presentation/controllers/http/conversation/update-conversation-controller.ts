import { IUpdateConversation } from "../../../../domain/use-cases/conversation/update-conversation"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class UpdateConversationController implements HttpController {
  constructor(
    private readonly updateConversation: IUpdateConversation,
  ) {}

  async handle(request: UpdateConversationController.HttpRequest): Promise<HttpResponse<UpdateConversationController.Response>> {
    const { id } = request.params
    const { mode, adminId, status } = request.body

    const value = request.validated!

    const conversation = await this.updateConversation.updateConversation({
      id: value.id,
      mode: value.mode,
      adminId: value.adminId,
      status: value.status,
    })
    if (!conversation) {
      throw new ApplicationError('CONVERSATION_NOT_FOUND', 'The conversation does not exist.')
    }

    return ok(conversation.toJson())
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
