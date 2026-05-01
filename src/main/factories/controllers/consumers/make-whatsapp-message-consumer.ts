import { WhatsappMessagesConsumer } from "../../../../presentation/consumers/WhatsappMessagesConsumer"
import { makeWhatsappMessageReceiver } from "../../usecases/whatsapp/whatsapp-message-receiver-factory"

export const makeWhatsappMessagesConsumer = (): WhatsappMessagesConsumer => {
  return new WhatsappMessagesConsumer(makeWhatsappMessageReceiver())
}
