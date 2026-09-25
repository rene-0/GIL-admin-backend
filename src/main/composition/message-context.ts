import { CanGetMessages } from '../../data/use-cases/can/can-get-messages'
import { CanSendMessage } from '../../data/use-cases/can/can-send-message'
import { GetConfiguration } from '../../data/use-cases/configuration/get-configuration'
import { GetMedia } from '../../data/use-cases/message/get-media'
import { GetMessages } from '../../data/use-cases/message/get-messages'
import { SendMessage } from '../../data/use-cases/message/send-message'
import { ConfigurationRepository } from '../../infrastructure/db/postgres/repositories/configuration-repository'
import { ConversationsRepository } from '../../infrastructure/db/postgres/repositories/conversation-repository'
import { MessageRepository } from '../../infrastructure/db/postgres/repositories/message-repository'
import { GetMediaController } from '../../presentation/controllers/http/message/get-media-controller'
import { GetMessagesController } from '../../presentation/controllers/http/message/get-messages-controller'
import { SendMessageController } from '../../presentation/controllers/http/message/send-message-controller'

export const composeMessageContext = () => {
  const messageRepository = new MessageRepository()
  const conversationRepository = new ConversationsRepository()
  const configurationRepository = new ConfigurationRepository()
  return {
    send: new SendMessageController(new SendMessage(conversationRepository, messageRepository, configurationRepository), new CanSendMessage(conversationRepository)),
    list: new GetMessagesController(new CanGetMessages(conversationRepository), new GetMessages(messageRepository)),
    media: new GetMediaController(new GetConfiguration(configurationRepository), new GetMedia()),
  }
}

