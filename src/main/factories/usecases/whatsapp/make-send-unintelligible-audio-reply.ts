import { SendUnintelligibleAudioReply } from '../../../../data/use-cases/whatsapp/send-unintelligible-audio-reply'
import { ConfigurationRepository } from '../../../../infrastructure/db/postgres/repositories/configuration-repository'
import { ConversationsRepository } from '../../../../infrastructure/db/postgres/repositories/conversation-repository'
import { MessageRepository } from '../../../../infrastructure/db/postgres/repositories/message-repository'

export const makeSendUnintelligibleAudioReply = (): SendUnintelligibleAudioReply =>
  new SendUnintelligibleAudioReply(new ConversationsRepository(), new MessageRepository(), new ConfigurationRepository())
