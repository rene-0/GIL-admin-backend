import { makeWhatsappMessagesConsumer } from "../factories/controllers/consumers/make-whatsapp-message-consumer-factory"
import { makeSendGeminiAnswerConsumer } from "../factories/controllers/consumers/send-gemini-answer-consumer-factory"

export default (): void => {
  makeWhatsappMessagesConsumer().handle() // Provavelmente criar um adapter passando coisas como queue e exchange
  makeSendGeminiAnswerConsumer().handle() // Provavelmente criar um adapter passando coisas como queue e exchange
}
