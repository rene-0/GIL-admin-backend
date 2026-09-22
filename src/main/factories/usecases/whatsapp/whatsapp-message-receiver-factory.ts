import { WhatsappMessageHandler } from '../../../../data/use-cases/whatsapp/whatsapp-message-handler'
import { ConfigurationRepository } from '../../../../infrastructure/db/postgres/repositories/configuration-repository'
import { ContactsRepository } from '../../../../infrastructure/db/postgres/repositories/contact-repository'
import { MessageRepository } from '../../../../infrastructure/db/postgres/repositories/message-repository'
import { ProductRepository } from '../../../../infrastructure/db/postgres/repositories/product-repository'
import { WebhookEventsRepository } from '../../../../infrastructure/db/postgres/repositories/webhook-events-repository'
import { WhatsappAudioTranscriber } from '../../../../infrastructure/services/whatsapp-audio-transcriber'
import { makeFindOrCreateConversation } from '../conversation/find-or-create-conversation-factory'

export const makeWhatsappMessageReceiver = () => {
  return new WhatsappMessageHandler(
    new WebhookEventsRepository(),
    new MessageRepository(),
    new ContactsRepository(),
    makeFindOrCreateConversation(),
    new ConfigurationRepository(),
    new WhatsappAudioTranscriber(),
    new ProductRepository(),
  )
}
