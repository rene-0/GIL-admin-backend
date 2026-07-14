import { SendGeminiAnswer } from "../../../../data/use-cases/whatsapp/send-gemini-answer"
import { ConfigurationRepository } from "../../../../infrastructure/db/postgres/repositories/configuration-repository"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversation-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"
import { ProductRepository } from "../../../../infrastructure/db/postgres/repositories/product-repository"
import { makeCanCreateOrder } from "../can/can-create-order-factory"
import { makeUpdateConversation } from "../conversation/update-conversation-factory"
import { makeCreateOrder } from "../order/create-order-factory"

export const makeSendGeminiAnswer = () =>
  new SendGeminiAnswer(
    new MessageRepository(),
    new ConversationsRepository(),
    new ProductRepository(),
    new OrderRepository(),
    makeCreateOrder(),
    makeCanCreateOrder(),
    makeUpdateConversation(),
    new ConfigurationRepository(),
  )
