import { makeAutomaticMessageTypeReplyConsumer } from "../factories/controllers/consumers/make-automatic-message-type-reply-consumer"
import { makeAutomaticReplyConsumer } from "../factories/controllers/consumers/make-automatic-reply-consumer-factory"
import { makeWhatsappMessagesConsumer } from "../factories/controllers/consumers/make-whatsapp-message-consumer-factory"

export default (): void => {
  makeWhatsappMessagesConsumer().handle() // Provavelmente criar um adapter passando coisas como queue e exchange
  makeAutomaticReplyConsumer().handle()
  makeAutomaticMessageTypeReplyConsumer().handle()
}
