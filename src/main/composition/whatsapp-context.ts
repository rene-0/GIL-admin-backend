import { TableRepository } from '../../infrastructure/db/postgres/repositories/table-repository'
import { ConversationHistoryBuilder } from '../../data/services/whatsapp/conversation-history-builder'
import { GeminiToolExecutor } from '../../data/services/whatsapp/gemini-tool-executor'
import { CanCreateOrder } from '../../data/use-cases/can/can-create-order'
import { FindOrCreateConversation } from '../../data/use-cases/conversation/find-or-create-conversation'
import { UpdateConversation } from '../../data/use-cases/conversation/update-conversation'
import { CreateOrder } from '../../data/use-cases/order/create-order'
import { AutomaticReplyRouter } from '../../data/use-cases/whatsapp/automatic-reply-router'
import { SendGeminiReply } from '../../data/use-cases/whatsapp/send-gemini-reply'
import { SendMessageTypeReply } from '../../data/use-cases/whatsapp/send-message-type-reply'
import { SendScheduleReply } from '../../data/use-cases/whatsapp/send-schedule-reply'
import { SendUnintelligibleAudioReply } from '../../data/use-cases/whatsapp/send-unintelligible-audio-reply'
import { WhatsappMessageHandler } from '../../data/use-cases/whatsapp/whatsapp-message-handler'
import { ConfigurationRepository } from '../../infrastructure/db/postgres/repositories/configuration-repository'
import { ContactsRepository } from '../../infrastructure/db/postgres/repositories/contact-repository'
import { ConversationsRepository } from '../../infrastructure/db/postgres/repositories/conversation-repository'
import { MessageRepository } from '../../infrastructure/db/postgres/repositories/message-repository'
import { OpeningHourExceptionRepository } from '../../infrastructure/db/postgres/repositories/opening-hour-exception-repository'
import { OpeningHourRepository } from '../../infrastructure/db/postgres/repositories/opening-hour-repository'
import { OrderRepository } from '../../infrastructure/db/postgres/repositories/order-repository'
import { ProductRepository } from '../../infrastructure/db/postgres/repositories/product-repository'
import { WebhookEventsRepository } from '../../infrastructure/db/postgres/repositories/webhook-events-repository'
import { WhatsappAudioTranscriber } from '../../infrastructure/services/whatsapp-audio-transcriber'
import { AutomaticMessageTypeReplyConsumer } from '../../presentation/consumers/automatic-message-type-reply-consumer'
import { AutomaticReplyConsumer } from '../../presentation/consumers/automatic-reply-consumer'
import { WhatsappMessagesConsumer } from '../../presentation/consumers/whatsapp-messages-consumer'

const conversationRepository = new ConversationsRepository()
const messageRepository = new MessageRepository()
const configurationRepository = new ConfigurationRepository()
const contactRepository = new ContactsRepository()
const orderRepository = new OrderRepository()
const productRepository = new ProductRepository()
const webhookRepository = new WebhookEventsRepository()

const createOrder = new CreateOrder(orderRepository, configurationRepository, new TableRepository())
const canCreateOrder = new CanCreateOrder(contactRepository, orderRepository)
const updateConversation = new UpdateConversation(conversationRepository)
const sendGeminiReply = new SendGeminiReply(
  messageRepository,
  conversationRepository,
  productRepository,
  orderRepository,
  new ConversationHistoryBuilder(messageRepository),
  new GeminiToolExecutor(createOrder, canCreateOrder, updateConversation),
  configurationRepository,
)
const automaticReply = new AutomaticReplyRouter(
  new SendScheduleReply(conversationRepository, messageRepository, new OpeningHourExceptionRepository(), new OpeningHourRepository(), configurationRepository),
  sendGeminiReply,
  new SendUnintelligibleAudioReply(conversationRepository, messageRepository, configurationRepository),
)

export const whatsappContext = {
  messageConsumer: new WhatsappMessagesConsumer(new WhatsappMessageHandler(
    webhookRepository,
    messageRepository,
    contactRepository,
    new FindOrCreateConversation(conversationRepository),
    configurationRepository,
    new WhatsappAudioTranscriber(),
    productRepository,
  )),
  automaticReplyConsumer: new AutomaticReplyConsumer(automaticReply),
  messageTypeReplyConsumer: new AutomaticMessageTypeReplyConsumer(
    new SendMessageTypeReply(conversationRepository, messageRepository, configurationRepository),
  ),
}
