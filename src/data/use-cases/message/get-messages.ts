import { Message } from "../../../domain/models/entities/Message"
import { IGetMessages } from "../../../domain/use-cases/message/get-messages"
import { FindConversationMessagesRepository } from "../../protocols/message/find-conversation-messages-repository"

type MessageSender = "agent" | "customer" | "ai"

export class GetMessages implements IGetMessages {
  constructor(private readonly findConversationMessagesRepository: FindConversationMessagesRepository) {}
  async getMessages({ conversationId, offset = 0, limit = 20 }: IGetMessages.Request): Promise<IGetMessages.Response> {
    const messages = await this.findConversationMessagesRepository.findConversationMessages({ conversationId, offset, limit })
    return messages
      .map((message) => {
        const sender: MessageSender = message.sender || (message.from === process.env.WB_PHONE_ID ? "agent" : "customer")

        return new Message(
          message.id,
          message.content,
          message.type,
          message.from,
          sender,
          message.adminId ?? null,
          message.contactId,
          message.conversationId,
          message.createdAt,
          message.updatedAt,
        )
      })
      .reverse()
  }
}
