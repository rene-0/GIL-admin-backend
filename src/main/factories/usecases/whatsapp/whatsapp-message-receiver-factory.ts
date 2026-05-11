import { WhatsappMessageHandler } from "../../../../data/use-cases/whatsapp/whatsapp-message-handler"
import { ContactsRepository } from "../../../../infrastructure/db/postgres/repositories/contacts-repository"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"
import { OrderRepository } from "../../../../infrastructure/db/postgres/repositories/order-repository"
import { ProductRepository } from "../../../../infrastructure/db/postgres/repositories/product-repository"
import { WebhookEventsRepository } from "../../../../infrastructure/db/postgres/repositories/webhook-events-repository"
import { makeCanCreateOrder } from "../can/can-create-order-factory"
import { makeCreateOrder } from "../order/create-order-factory"

export const makeWhatsappMessageReceiver = () => {
  return new WhatsappMessageHandler(
    new WebhookEventsRepository(),
    new MessageRepository(),
    new ContactsRepository(),
    new ConversationsRepository(),
    new ProductRepository(),
    new OrderRepository(),
    makeCreateOrder(),
    makeCanCreateOrder(),
  )
}
