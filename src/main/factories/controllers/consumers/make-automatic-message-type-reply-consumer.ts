import { AutomaticMessageTypeReplyConsumer } from "../../../../presentation/consumers/automatic-message-type-reply-consumer"
import { makeSendMessageTypeReply } from "../../usecases/whatsapp/make-send-message-type-reply-factory"

export const makeAutomaticMessageTypeReplyConsumer = (): AutomaticMessageTypeReplyConsumer => {
  return new AutomaticMessageTypeReplyConsumer(makeSendMessageTypeReply())
}
