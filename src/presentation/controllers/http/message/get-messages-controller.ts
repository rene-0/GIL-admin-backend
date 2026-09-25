import { ApplicationError } from '../../../../domain/errors/application-error'
import { Message } from '../../../../domain/models/entities/Message'
import { ICanGetMessages } from '../../../../domain/use-cases/can/can-get-messages'
import { IGetMessages } from '../../../../domain/use-cases/message/get-messages'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetMessagesController implements HttpController {
  constructor(
    private readonly canGetMessages: ICanGetMessages,
    private readonly getMessages: IGetMessages,
  ) {}

  async handle(request: GetMessagesController.HttpRequest): Promise<HttpResponse<GetMessagesController.Response>> {
    const { conversationId, offset, limit } = request.query

    const canGet = await this.canGetMessages.canGetMessages({ conversationId })
    if (!canGet) {
      throw new ApplicationError('MESSAGES_NOT_AVAILABLE', 'As mensagens não estão disponíveis para esta conversa.')
    }

    const message = await this.getMessages.getMessages({ conversationId, offset: Number(offset), limit: Number(limit) })

    return ok(message)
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
