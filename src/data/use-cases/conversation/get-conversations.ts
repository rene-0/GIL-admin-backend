import { Contact } from "../../../domain/models/entities/Contact"
import { Conversation } from "../../../domain/models/entities/Conversation"
import { Message } from "../../../domain/models/entities/Message"
import { IGetConversations } from "../../../domain/use-cases/conversation/get-conversations"
import { GetConversationsRepository } from "../../protocols/conversation/get-conversations-repository"

export class GetConversations implements IGetConversations {
  constructor(private readonly getConversationsRepository: GetConversationsRepository) {}

  async getConversations(status?: IGetConversations.Status): Promise<IGetConversations.Response> {
    const conversations = await this.getConversationsRepository.getConversations(status)
    return conversations.map(
      (conversation) =>
        new Conversation(
          conversation.id,
          conversation.contactId,
          conversation.adminId,
          conversation.status,
          conversation.mode,
          conversation.createdAt,
          conversation.updatedAt,
          new Contact(
            conversation.contact.id,
            conversation.contact.name,
            conversation.contact.phoneNumber,
            conversation.contact.lastMessageAt,
            conversation.contact.createdAt,
            conversation.contact.updatedAt,
          ),
          conversation.latestMessage
            ? new Message(
                conversation.latestMessage?.id,
                conversation.latestMessage?.content,
                conversation.latestMessage?.type,
                conversation.latestMessage?.from,
                conversation.latestMessage?.sender,
                conversation.latestMessage?.adminId,
                conversation.latestMessage?.contactId,
                conversation.latestMessage?.conversationId,
                conversation.latestMessage?.sentAt,
                conversation.latestMessage?.createdAt,
                conversation.latestMessage?.updatedAt,
              )
            : undefined,
        ),
    )
  }
}
