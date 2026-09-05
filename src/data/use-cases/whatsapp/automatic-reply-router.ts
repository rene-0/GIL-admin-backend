import { IAutomaticReplyRouter } from "../../../domain/use-cases/whatsapp/automatic-reply-router"
import { ISendGeminiReply } from "../../../domain/use-cases/whatsapp/send-gemini-reply"
import { ISendScheduleReply } from "../../../domain/use-cases/whatsapp/send-schedule-reply"

export class AutomaticReplyRouter implements IAutomaticReplyRouter {
  constructor(
    private readonly sendScheduleReply: ISendScheduleReply,
    private readonly sendGeminiReply: ISendGeminiReply,
  ) {}
  async automaticReplyRouter(request: IAutomaticReplyRouter.Request): Promise<IAutomaticReplyRouter.Response> {
    const scheduleReplySent = await this.sendScheduleReply.sendScheduleReply({ conversationId: request.conversationId })

    if (scheduleReplySent) {
      return
    }

    await this.sendGeminiReply.sendGeminiReply({ conversationId: request.conversationId })
  }
}
