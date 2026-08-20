import { IAutomaticReplyRouter } from "../../domain/use-cases/whatsapp/automatic-reply-router"
import { bullMQManager } from "../../infrastructure/db/postgres/helpers/bullmq"
import { ConsumerController } from "../protocols/queue/consumer-controller"

export class AutomaticReplyConsumer implements ConsumerController {
  constructor(private readonly automaticReply: IAutomaticReplyRouter) {}
  async handle(): Promise<void> {
    try {
      await bullMQManager.consume("automatic-conversation-reply", async (msg) => {
        await this.automaticReply.automaticReplyRouter({ conversationId: msg.conversationId })
      })
    } catch (error) {
      console.error("Error sending automatic reply:", error)
    }
  }
}
