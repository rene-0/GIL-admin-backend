import { SendGeminiAnswerConsumer } from "../../../../presentation/consumers/SendGeminiAnswerConsumer"
import { makeSendGeminiAnswer } from "../../usecases/whatsapp/send-gemini-answer"

export const makeSendGeminiAnswerConsumer = () => new SendGeminiAnswerConsumer(makeSendGeminiAnswer())
