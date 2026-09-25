import { Contact } from "../../../domain/models/entities/Contact"
import { ApplicationError } from '../../../domain/errors/application-error'
import { Conversation } from "../../../domain/models/entities/Conversation"
import { Message } from "../../../domain/models/entities/Message"
import { IUpdateConversation } from "../../../domain/use-cases/conversation/update-conversation"
import { SocketIoHelper } from "../../../presentation/helpers/SocketIoHelper"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"
import { UpdateConversationRepository } from "../../protocols/conversation/update-conversation-repository"

export class UpdateConversation implements IUpdateConversation {
  constructor(private readonly updateConversationRepository: UpdateConversationRepository & FindConversationByIdRepository) {}

  async updateConversation(request: IUpdateConversation.Request): Promise<IUpdateConversation.Response> {
    const updatedConversation = await this.updateConversationRepository.updateConversation(request)
    if (!updatedConversation) {
      throw new ApplicationError('CONVERSATION_NOT_FOUND', 'A conversa que seria atualizada não existe.')
    }
    const conversation = await this.updateConversationRepository.findConversationById({ id: updatedConversation.id })
    if (!conversation) {
      throw new Error('Failed to retrieve the updated conversation')
    }
    const conversationModel = new Conversation(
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
    SocketIoHelper.instance.io.emit("update-conversation", conversationModel.toJson())
    return conversationModel
  }
}
