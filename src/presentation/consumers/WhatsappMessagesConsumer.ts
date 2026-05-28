import { IWhatsappMessageHandler } from "../../domain/use-cases/whatsapp/whatsapp-message-handler"
import { rabbit } from "../../infrastructure/db/postgres/helpers/rabbitmq"
import { ConsumerController } from "../protocols/queue/consumer-controller"

export class WhatsappMessagesConsumer implements ConsumerController {
  constructor(private readonly whatsappMessageHandler: IWhatsappMessageHandler) {}
  async handle(): Promise<void> {
    try {
      await rabbit.consume("process-message", "webhook-event", async (msg) => {
        await this.whatsappMessageHandler.receiveMessage(msg)
      })
    } catch (error) {
      console.error("Error processing WhatsApp message event:", error)
    }
  }
}
