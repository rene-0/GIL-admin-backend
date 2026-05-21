import { CanGetMessages } from "../../../../data/use-cases/can/can-get-messages"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"

export const makeCanGetMessages = (): CanGetMessages => {
  return new CanGetMessages(new ConversationsRepository())
}
