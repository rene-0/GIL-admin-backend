import { WhatsappMessageHandler } from "../../../../data/use-cases/whatsapp/whatsapp-message-handler"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contact-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"
import { ProductRepository } from "../../../../infrastructure/db/postgres/repositories/product-repository"
import { WebhookEventsRepository } from "../../../../infrastructure/db/postgres/repositories/webhook-events-repository"
import { makeCanCreateOrder } from "../can/can-create-order-factory"
import { makeFindOrCreateConversation } from "../conversation/find-or-create-conversation-factory"
import { makeUpdateConversation } from "../conversation/update-conversation-factory"
import { makeCreateOrder } from "../order/create-order-factory"

export const makeWhatsappMessageReceiver = () => {
  return new WhatsappMessageHandler(
    new WebhookEventsRepository(),
    new MessageRepository(),
    new ContactsRepository(),
    makeFindOrCreateConversation(),
    new ProductRepository(),
    new OrderRepository(),
    makeCreateOrder(),
    makeCanCreateOrder(),
    makeUpdateConversation(),
  )
}
