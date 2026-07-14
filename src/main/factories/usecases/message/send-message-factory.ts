import { SendMessage } from "../../../../data/use-cases/message/send-message"
import { ConfigurationRepository } from "../../../../infrastructure/db/postgres/repositories/configuration-repository"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversation-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"

export const makeSendMessage = (): SendMessage => {
  return new SendMessage(new ConversationsRepository(), new MessageRepository(), new ConfigurationRepository())
}
