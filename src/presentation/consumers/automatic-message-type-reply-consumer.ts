import { ISendMessageTypeReply } from "../../domain/use-cases/whatsapp/send-message-type-reply"
import { bullMQManager } from "../../infrastructure/db/postgres/helpers/bullmq"
import { ConsumerController } from "../protocols/queue/consumer-controller"

export class AutomaticMessageTypeReplyConsumer implements ConsumerController {
  constructor(private readonly sendMessageTypeReply: ISendMessageTypeReply) {}
  async handle(): Promise<void> {
    try {
      await bullMQManager.consume("automatic-message-type-reply", async (msg) => {
        await this.sendMessageTypeReply.sendMessageTypeReply({ conversationId: msg.conversationId })
      })
    } catch (error) {
      console.error("Error sending automatic reply:", error)
    }
  }
}
