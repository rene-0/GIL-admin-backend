import { ConversationHistoryBuilder } from '../../../../data/services/whatsapp/conversation-history-builder'
import { GeminiToolExecutor } from '../../../../data/services/whatsapp/gemini-tool-executor'
import { SendGeminiReply } from '../../../../data/use-cases/whatsapp/send-gemini-reply'
import { ConfigurationRepository } from '../../../../infrastructure/db/postgres/repositories/configuration-repository'
import { ConversationsRepository } from '../../../../infrastructure/db/postgres/repositories/conversation-repository'
import { MessageRepository } from '../../../../infrastructure/db/postgres/repositories/message-repository'
import { OrderRepository } from '../../../../infrastructure/db/postgres/repositories/order-repository'
import { ProductRepository } from '../../../../infrastructure/db/postgres/repositories/product-repository'
import { makeCanCreateOrder } from '../can/can-create-order-factory'
import { makeUpdateConversation } from '../conversation/update-conversation-factory'
import { makeCreateOrder } from '../order/create-order-factory'

export const makeSendGeminiReply = (): SendGeminiReply => {
  const messageRepository = new MessageRepository()
  return new SendGeminiReply(
    messageRepository,
    new ConversationsRepository(),
    new ProductRepository(),
    new OrderRepository(),
    new ConversationHistoryBuilder(messageRepository),
    new GeminiToolExecutor(makeCreateOrder(), makeCanCreateOrder(), makeUpdateConversation()),
    new ConfigurationRepository(),
  )
}
