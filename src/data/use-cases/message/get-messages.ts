import { Message } from "../../../domain/models/entities/Message"
import { IGetMessages } from "../../../domain/use-cases/message/get-messages"
import { FindConversationMessagesRepository } from "../../protocols/message/find-conversation-messages-repository"
export class GetMessages implements IGetMessages {
  constructor(private readonly findConversationMessagesRepository: FindConversationMessagesRepository) {}
  async getMessages({ conversationId, offset = 0, limit = 20 }: IGetMessages.Request): Promise<IGetMessages.Response> {
    const messages = await this.findConversationMessagesRepository.findConversationMessages({ conversationId, offset, limit })
    return messages
      .map(
        (message) =>
          new Message(
            message.id,
            message.content,
            message.type,
            message.from,
            message.sender,
            message.adminId ?? null,
            message.contactId,
            message.conversationId,
            message.sentAt,
            message.createdAt,
            message.updatedAt,
            message.transcription,
            message.transcriptionStatus,
            message.mediaUrl,
            message.mediaId,
            message.mediaMimeType,
          ),
      )
      .reverse()
  }
}
