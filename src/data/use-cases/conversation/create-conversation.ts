import { Contact } from "../../../domain/models/entities/Contact"
import { Conversation } from "../../../domain/models/entities/Conversation"
import { Message } from "../../../domain/models/entities/Message"
import { ICreateConversation } from "../../../domain/use-cases/conversation/create-conversation"
import { CreateConversationRepository } from "../../protocols/conversation/create-conversation-repository"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"

export class CreateConversation implements ICreateConversation {
  constructor(private readonly createConversationRepository: CreateConversationRepository & FindConversationByIdRepository) {}

  async createConversation(request: ICreateConversation.Request): Promise<ICreateConversation.Response> {
    const createConversation = await this.createConversationRepository.createConversation(request)
    if (!createConversation) {
      throw new Error("Erro ao criar a conversa.")
    }
    const conversation = await this.createConversationRepository.findConversationById({ id: createConversation.id })
    if (!conversation) {
      throw new Error("Conversa não encontrada.")
    }
    return new Conversation(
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
            conversation.latestMessage.id,
            conversation.latestMessage.content,
            conversation.latestMessage.type,
            conversation.latestMessage.from,
            conversation.latestMessage.sender,
            conversation.latestMessage.adminId,
            conversation.latestMessage.contactId,
            conversation.latestMessage.conversationId,
            conversation.latestMessage.sentAt,
            conversation.latestMessage.createdAt,
            conversation.latestMessage.updatedAt,
          )
        : undefined,
    )
  }
}
