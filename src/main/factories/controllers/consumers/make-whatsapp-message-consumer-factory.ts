import { WhatsappMessagesConsumer } from "../../../../presentation/consumers/whatsapp-messages-consumer"
import { makeWhatsappMessageReceiver } from "../../usecases/whatsapp/whatsapp-message-receiver-factory"

export const makeWhatsappMessagesConsumer = (): WhatsappMessagesConsumer => {
  return new WhatsappMessagesConsumer(makeWhatsappMessageReceiver())
}
