import { Message } from "../../../../domain/models/entities/Message"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { ICanSendMessage } from "../../../../domain/use-cases/can/can-send-message"
import { ISendMessage } from "../../../../domain/use-cases/message/send-message"
import { ok } from "../../../helpers/http-response"
import { SocketIoHelper } from "../../../helpers/SocketIoHelper"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class SendMessageController implements HttpController {
  constructor(
    private readonly sendMessage: ISendMessage,
    private readonly canSendMessage: ICanSendMessage,
  ) {}

  async handle(request: SendMessageController.HttpRequest): Promise<HttpResponse<SendMessageController.Response>> {
    const { content, conversationId } = request.body
    const adminId = request.auth!.id

    const canSend = await this.canSendMessage.canSendMessage({ conversationId })

    if (!canSend) {
      throw new ApplicationError('STORE_SERVICE_WINDOW_CLOSED', 'A janela de atendimento está fechada para este contato.')
    }

    const message = await this.sendMessage.sendMessage({
      content,
      adminId,
      conversationId,
    })
    SocketIoHelper.instance.io.emit("new-message", message.toJSON())

    return ok(message.toJSON())
  }
}

export namespace SendMessageController {
  export type HttpRequest = Request<any, any, Body>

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
