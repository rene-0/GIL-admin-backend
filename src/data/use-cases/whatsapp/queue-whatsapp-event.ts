import crypto from "crypto"
import stringify from "fast-json-stable-stringify"
import { IQueueWhatsappEvent } from "../../../domain/use-cases/whatsapp/queue-whatsapp-event"
import { bullMQManager } from "../../../infrastructure/db/postgres/helpers/bullmq"
import { CreateWebhookEventRepository } from "../../protocols/whatsapp/create-webhook-event"

export class QueueWhatsappEvent implements IQueueWhatsappEvent {
  constructor(private readonly createWebHookEvent: CreateWebhookEventRepository) {}
  async queueEvent(request: IQueueWhatsappEvent.Request): Promise<boolean> {
    const payload = request

    try {
      const payloadHash = this.generatePayloadHash(payload)

      const event = await this.createWebHookEvent.createWebhookEvent({
        payload: JSON.stringify(payload),
        payloadHash,
        eventType: "messages",
      })

      if (!event) {
        throw new Error("Failed to create webhook event in database")
      }
      const messages = payload.entry[0].changes[0].value?.messages
      if (!messages) {
        console.log("WhatsApp non-message event:" /*, JSON.stringify(payload, null, 2)*/)
        return true
      }

      messages.forEach((message) => {
        bullMQManager.publish("whatsapp-messages", "write-contact-message", {
          eventId: event.id,
        })
      })

      return true
    } catch (error) {
      if (error instanceof Error && error.name === "SequelizeUniqueConstraintError") {
        return true
      }
      throw error
    }
  }

  private generatePayloadHash(payload: any): string {
    return crypto
      .createHash("sha256")
      .update(stringify(payload)) // Ordena o objeto para garantir que a mesma estrutura gere o mesmo hash
      .digest("hex")
  }
}
