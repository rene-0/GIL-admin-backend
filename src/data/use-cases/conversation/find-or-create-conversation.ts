import { Transaction } from "sequelize"
import { Contact } from "../../../domain/models/entities/Contact"
import { Conversation } from "../../../domain/models/entities/Conversation"
import { Message } from "../../../domain/models/entities/Message"
import { IFindOrCreateConversation } from "../../../domain/use-cases/conversation/find-or-create-conversation"
import { SocketIoHelper } from "../../../presentation/helpers/SocketIoHelper"
import { CreateConversationRepository } from "../../protocols/conversation/create-conversation-repository"
import { FindConversationByContactIdRepository } from "../../protocols/conversation/find-conversation-by-contact-id"

export class FindOrCreateConversation implements IFindOrCreateConversation {
  constructor(private readonly conversationRepository: FindConversationByContactIdRepository & CreateConversationRepository) {}

  async findOrCreateConversation(
    { contactId, mode, adminId = null, status = "open" }: IFindOrCreateConversation.Request,
    transaction?: Transaction,
  ): Promise<IFindOrCreateConversation.Response> {
    let conversation = await this.conversationRepository.findConversationByContactId({ contactId }, transaction)
    if (conversation && conversation.status === "open") {
      return this.databaseConversationToDomain(conversation)
    } else {
      await this.conversationRepository.createConversation(
        {
          contactId,
          adminId,
          mode,
          status,
        },
        transaction,
      )
      conversation = await this.conversationRepository.findConversationByContactId({ contactId }, transaction)
      if (!conversation) {
        throw new Error("Failed to create conversation")
      }
      SocketIoHelper.instance.io.emit("new-conversation", this.databaseConversationToDomain(conversation).toJson())
    }

    return this.databaseConversationToDomain(conversation)
  }

  private databaseConversationToDomain(conversation: FindConversationByContactIdRepository.Response): Conversation {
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
