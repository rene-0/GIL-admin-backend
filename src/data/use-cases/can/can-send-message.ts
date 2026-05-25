import { ICanSendMessage } from "../../../domain/use-cases/can/can-send-message"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"

export class CanSendMessage implements ICanSendMessage {
  constructor(private readonly findConversationByIdRepository: FindConversationByIdRepository) {}
  async canSendMessage({ conversationId }: ICanSendMessage.Request): Promise<ICanSendMessage.Response> {
    const conversation = await this.findConversationByIdRepository.findConversationById({ id: conversationId })

    if (!conversation) {
      return false
    }

    if (conversation.status === "closed") {
      return false
    }

    if (conversation.contact.lastMessageAt === null) {
      return false
    }

    const lastMessageUnix = Number(conversation.contact.lastMessageAt) * 1000
    const twentyFourHoursInMillis = 24 * 60 * 60 * 1000

    if (Date.now() > lastMessageUnix + twentyFourHoursInMillis) {
      return false
    }

    return true
  }
}
