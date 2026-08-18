import { AutomaticReplyConsumer } from "../../../../presentation/consumers/AutomaticReplyConsumer"
import { makeAutomaticReplyRouter } from "../../usecases/whatsapp/make-automatic-reply-router-factory"

export const makeAutomaticReplyConsumer = (): AutomaticReplyConsumer => {
  return new AutomaticReplyConsumer(makeAutomaticReplyRouter())
}
