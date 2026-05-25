import { CanSendMessage } from "../../../../data/use-cases/can/can-send-message"
import { ConversationsRepository } from "../../../../infrastructure/db/postgres/repositories/conversations-repository"

export const makeCanSendMessage = (): CanSendMessage => {
  return new CanSendMessage(new ConversationsRepository())
}
