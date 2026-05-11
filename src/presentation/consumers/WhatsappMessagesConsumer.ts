import { IWhatsappMessageHandler } from "../../domain/use-cases/whatsapp/whatsapp-message-handler"
import { rabbit } from "../../infrastructure/db/postgres/helpers/rabbitmq"
import { SocketIoHelper } from "../helpers/SocketIoHelper"
import { ConsumerController } from "../protocols/queue/consumer-controller"

export class WhatsappMessagesConsumer implements ConsumerController {
  constructor(private readonly whatsappMessageHandler: IWhatsappMessageHandler) {}
  async handle(): Promise<void> {
    try {
      await rabbit.consume("process-message", "webhook-event", async (msg) => {
        const response = await this.whatsappMessageHandler.receiveMessage(msg)
        if (!response) {
          return
        }
        response.messages.map((message) => SocketIoHelper.instance.io.emit("new-message", message))
        if (response.order) {
          SocketIoHelper.instance.io.emit("new-order", response.order)
        }
      })
    } catch (error) {
      console.error("Error processing WhatsApp message event:", error)
    }
  }
}
