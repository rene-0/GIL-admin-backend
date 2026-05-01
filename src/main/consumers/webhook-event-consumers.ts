import { makeWhatsappMessagesConsumer } from "../factories/controllers/consumers/make-whatsapp-message-consumer"

export default (): void => {
  makeWhatsappMessagesConsumer().handle() // Provavelmente criar um adapter passando coisas como queue e exchange
}
