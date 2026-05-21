import { ICanGetMessages } from "../../../domain/use-cases/can/can-get-messages"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"

export class CanGetMessages implements ICanGetMessages {
  constructor(private readonly findConversationByIdRepository: FindConversationByIdRepository) {}
  async canGetMessages({ conversationId }: ICanGetMessages.Request): Promise<ICanGetMessages.Response> {
    const conversation = await this.findConversationByIdRepository.findConversationById({ id: conversationId })

    if (!conversation) {
      return false
    }

    return true
  }
}
