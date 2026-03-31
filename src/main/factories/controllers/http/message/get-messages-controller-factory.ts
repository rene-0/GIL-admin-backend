import { GetMessagesController } from "../../../../../presentation/controllers/http/message/get-messages-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { getMessagesSchema } from "../../../../../presentation/validation/schemas/get-messages-schema"
import { makeCanGetMessages } from "../../../usecases/can/can-get-messages-factory"
import { makeGetMessages } from "../../../usecases/message/get-messages-factory"

export const makeGetMessagesController = (): GetMessagesController => {
  return new GetMessagesController(makeCanGetMessages(), makeGetMessages(), new SchemaValidator(getMessagesSchema))
}
