import { GetMessages } from "../../../../data/use-cases/message/get-messages"
import { MessageRepository } from "../../../../infrastructure/db/postgres/repositories/message-repository"

export const makeGetMessages = (): GetMessages => {
  return new GetMessages(new MessageRepository())
}
