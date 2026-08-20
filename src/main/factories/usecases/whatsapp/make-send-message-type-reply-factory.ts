import { SendMessageTypeReply } from "../../../../data/use-cases/whatsapp/send-message-type-reply"
import { ConfigurationRepository } from "../../../../infrastructure/db/postgres/repositories/configuration-repository"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversation-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"

export const makeSendMessageTypeReply = () =>
  new SendMessageTypeReply(new ConversationsRepository(), new MessageRepository(), new ConfigurationRepository())
