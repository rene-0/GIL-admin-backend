import { IWhatsappMessageHandler } from "../../domain/use-cases/whatsapp/whatsapp-message-handler"
import { bullMQManager } from "../../infrastructure/db/postgres/helpers/bullmq"
import { ConsumerController } from "../protocols/queue/consumer-controller"

export class WhatsappMessagesConsumer implements ConsumerController {
  constructor(private readonly whatsappMessageHandler: IWhatsappMessageHandler) {}
  async handle(): Promise<void> {
    try {
      await bullMQManager.consume("whatsapp-messages", async (msg) => {
        await this.whatsappMessageHandler.receiveMessage(msg)
      })
    } catch (error) {
      console.error("Error processing WhatsApp message event:", error)
    }
  }
}
