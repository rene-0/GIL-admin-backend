import { IAutomaticReplyRouter } from '../../../domain/use-cases/whatsapp/automatic-reply-router'
import { ISendGeminiReply } from '../../../domain/use-cases/whatsapp/send-gemini-reply'
import { ISendScheduleReply } from '../../../domain/use-cases/whatsapp/send-schedule-reply'
import { ISendUnintelligibleAudioReply } from '../../../domain/use-cases/whatsapp/send-unintelligible-audio-reply'

export class AutomaticReplyRouter implements IAutomaticReplyRouter {
  constructor(
    private readonly sendScheduleReply: ISendScheduleReply,
    private readonly sendGeminiReply: ISendGeminiReply,
    private readonly sendUnintelligibleAudioReply: ISendUnintelligibleAudioReply,
  ) {}
  async automaticReplyRouter({ conversationId, messages }: IAutomaticReplyRouter.Request): Promise<IAutomaticReplyRouter.Response> {
    const scheduleReplySent = await this.sendScheduleReply.sendScheduleReply({ conversationId })

    if (scheduleReplySent) {
      return
    }

    const unintelligebleAudioReply = await this.sendUnintelligibleAudioReply.sendUnintelligibleAudioReply({ conversationId, messages })

    if (unintelligebleAudioReply) {
      return
    }

    await this.sendGeminiReply.sendGeminiReply({ conversationId })
  }
}
