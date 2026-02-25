import { SendMessageController } from "../../../../../presentation/controllers/http/message/send-message-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { sendMessageSchema } from "../../../../../presentation/validation/schemas/send-message-schema"
import { makeSendMessage } from "../../../usecases/message/send-message-factory"

export const makeSendMessageController = (): SendMessageController => {
  return new SendMessageController(makeSendMessage(), new SchemaValidator(sendMessageSchema))
}
