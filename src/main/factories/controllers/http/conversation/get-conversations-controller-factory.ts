import { GetConversationsController } from "../../../../../presentation/controllers/http/conversation/get-conversations-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { getConversationsSchema } from "../../../../../presentation/validation/schemas/get-conversations-schema"
import { makeGetConversations } from "../../../usecases/conversation/get-conversations-factory"

export const makeGetConversationsController = (): GetConversationsController => {
  return new GetConversationsController(makeGetConversations(), new SchemaValidator(getConversationsSchema))
}
