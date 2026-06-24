import { ISendGeminiAnswer } from "../../domain/use-cases/whatsapp/send-gemini-answer"
import { bullMQManager } from "../../infrastructure/db/postgres/helpers/bullmq"
import { ConsumerController } from "../protocols/queue/consumer-controller"

export class SendGeminiAnswerConsumer implements ConsumerController {
  constructor(private readonly sendGeminiAnswer: ISendGeminiAnswer) {}
  async handle(): Promise<void> {
    try {
      await bullMQManager.consume("send-gemini-answer", async (msg) => {
        await this.sendGeminiAnswer.sendGeminiAnswer({ conversationId: msg.conversationId })
      })
    } catch (error) {
      console.error("Error sending gemini answer:", error)
    }
  }
}
