import { SendScheduleReply } from "../../../../data/use-cases/whatsapp/send-schedule-reply"
import { ConfigurationRepository } from "../../../../infrastructure/db/postgres/repositories/configuration-repository"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversation-repository"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"
import { OpeningHourExceptionRepository } from "../../../../infrastructure/db/postgres/repositories/opening-hour-exception-repository"
import { OpeningHourRepository } from "../../../../infrastructure/db/postgres/repositories/opening-hour-repository"

export const makeSendScheduleReply = () =>
  new SendScheduleReply(
    new ConversationsRepository(),
    new MessageRepository(),
    new OpeningHourExceptionRepository(),
    new OpeningHourRepository(),
    new ConfigurationRepository(),
  )
