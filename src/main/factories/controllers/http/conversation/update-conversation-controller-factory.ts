import { UpdateConversationController } from "../../../../../presentation/controllers/http/conversation/update-conversation-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { updateConversationSchema } from "../../../../../presentation/validation/schemas/update-conversation-schema"
import { makeUpdateConversation } from "../../../usecases/conversation/update-conversation-factory"

export const makeUpdateConversationController = (): UpdateConversationController => {
  return new UpdateConversationController(makeUpdateConversation(), new SchemaValidator(updateConversationSchema))
}
