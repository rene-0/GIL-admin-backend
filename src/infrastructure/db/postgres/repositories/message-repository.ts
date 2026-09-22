import { QueryTypes, Transaction } from "sequelize"
import { ConversationHasAIMessageRepository } from "../../../../data/protocols/message/conversation-has-ai-message"
import { CreateMessageRepository } from "../../../../data/protocols/message/create-message-repository"
import { FindContactMessagesRepository } from "../../../../data/protocols/message/find-contact-messages-repository"
import { FindConversationMessagesRepository } from "../../../../data/protocols/message/find-conversation-messages-repository"
import { GetConversationHistoryRepository } from "../../../../data/protocols/message/get-conversation-history-repository"
import { SendMessageRepository } from "../../../../data/protocols/message/send-message-repository"
import { UpdateMessageTranscriptionRepository } from "../../../../data/protocols/message/update-message-transcription-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"
import { WhatsappClient } from "../helpers/whatsapp-client"

export class MessageRepository
  implements
    SendMessageRepository,
    CreateMessageRepository,
    FindContactMessagesRepository,
    FindConversationMessagesRepository,
    ConversationHasAIMessageRepository,
    GetConversationHistoryRepository,
    UpdateMessageTranscriptionRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async getConversationHistory(
    request: GetConversationHistoryRepository.Request,
    transaction?: Transaction,
  ): Promise<GetConversationHistoryRepository.Response> {
    const sql = `select
      id,
      content,
      transcription,
      "transcriptionStatus",
      type,
      "mediaId",
      "mediaMimeType",
      "from",
      "contactId",
      "adminId",
      "conversationId",
      sender,
      "sentAt",
      "createdAt",
      "updatedAt"
    from "Messages"
    where "conversationId" = :conversationId
      and type in ('text', 'audio')
    ORDER BY "sentAt" DESC, "id" DESC`

    return await this.sequelize.query<GetConversationHistoryRepository.Response[0]>(sql, {
      replacements: {
        conversationId: request.conversationId,
      },
      type: QueryTypes.SELECT,
      transaction,
    })
  }

  async updateMessageTranscription(
    { id, transcription, transcriptionStatus }: UpdateMessageTranscriptionRepository.Request,
    transaction?: Transaction,
  ): Promise<void> {
    await this.sequelize.query(
      'update "Messages" set transcription = :transcription, "transcriptionStatus" = :transcriptionStatus, "updatedAt" = NOW() where id = :id',
      {
        replacements: { id, transcription: transcription ?? null, transcriptionStatus },
        type: QueryTypes.UPDATE,
        transaction,
      },
    )
  }

  async conversationHasAIMessage(request: ConversationHasAIMessageRepository.Request): Promise<ConversationHasAIMessageRepository.Response> {
    const iaMessages = await this.sequelize.query(`select 1 as "1" from "Messages" where "conversationId" = :conversationId and sender = 'ai'`, {
      replacements: { conversationId: request.conversationId },
      type: QueryTypes.SELECT,
    })

    return iaMessages.length > 0
  }
  async findContactMessages(request: FindContactMessagesRepository.Request): Promise<FindContactMessagesRepository.Response> {
    const offset = request.offset && request.offset >= 0 ? request.offset : 0
    const limit = request.limit && request.limit > 0 ? request.limit : 20

    return await this.sequelize.query<FindContactMessagesRepository.Response[0]>(
      `select
          id,
          content,
          transcription,
          "transcriptionStatus",
          "mediaUrl",
          "mediaId",
          "mediaMimeType",
          type,
          "from",
          "contactId",
          "adminId",
          "conversationId",
          sender,
          "sentAt",
          "createdAt",
          "updatedAt"
        from "Messages"
        where "contactId" = :contactId
        ORDER BY "createdAt" DESC, "id" DESC
        limit :limit
        offset :offset`,
      {
        replacements: {
          contactId: request.contactId,
          limit,
          offset,
        },
        type: QueryTypes.SELECT,
      },
    )
  }

  async findConversationMessages(
    request: FindConversationMessagesRepository.Request,
    transaction?: Transaction,
  ): Promise<FindConversationMessagesRepository.Response> {
    const offset = request?.offset
    const limit = request?.limit

    const hasPagination = typeof offset === "number" && offset >= 0 && typeof limit === "number" && limit > 0

    const sql = `select
      id,
      content,
      transcription,
      "transcriptionStatus",
      "mediaUrl",
      "mediaId",
      "mediaMimeType",
      type,
      "from",
      "contactId",
      "adminId",
      "conversationId",
      sender,
      "sentAt",
      "createdAt",
      "updatedAt"
    from "Messages"
    where "conversationId" = :conversationId
    ORDER BY "sentAt" DESC, "id" DESC
    ${hasPagination ? "limit :limit offset :offset" : ""}`

    return await this.sequelize.query<FindConversationMessagesRepository.Response[0]>(sql, {
      replacements: {
        conversationId: request.conversationId,
        limit,
        offset,
      },
      type: QueryTypes.SELECT,
      transaction,
    })
  }

  async sendMessage(
    { adminId, contactId, content, conversationId, sender, to }: SendMessageRepository.Request,
    { whatsappKey, whatsappPhoneId }: SendMessageRepository.WhatsappCredentials,
    transaction?: Transaction,
  ): Promise<SendMessageRepository.Response | null> {
    const whatsappClient = await this.createWhatsappClient(whatsappKey, whatsappPhoneId)
    const whatsappMessage = await whatsappClient.sendMessage({ to: to, body: content })
    return await this.createMessage(
      {
        id: whatsappMessage.messages[0].id,
        content: content,
        type: "text",
        adminId: adminId,
        from: whatsappPhoneId,
        contactId: contactId,
        conversationId: conversationId,
        sender: sender,
        sentAt: Math.floor(Date.now() / 1000).toString(),
      },
      transaction,
    )
  }

  async createMessage(
    { id, content, transcription, transcriptionStatus, mediaUrl, mediaId, mediaMimeType, type, adminId, from, contactId, conversationId, sender, sentAt }: CreateMessageRepository.Request,
    transaction?: Transaction,
  ): Promise<CreateMessageRepository.Response | null> {
    return await this.sequelize.query<CreateMessageRepository.Response>(
      'insert into "Messages" (id, content, transcription, "transcriptionStatus", "mediaUrl", "mediaId", "mediaMimeType", type, "adminId", "from", "contactId", "conversationId", sender, "sentAt") values (:id, :content, :transcription, :transcriptionStatus, :mediaUrl, :mediaId, :mediaMimeType, :type, :adminId, :from, :contactId, :conversationId, :sender, :sentAt) returning *',
      {
        replacements: {
          id,
          content,
          transcription: transcription ?? null,
          transcriptionStatus: transcriptionStatus ?? null,
          mediaUrl: mediaUrl ?? null,
          mediaId: mediaId ?? null,
          mediaMimeType: mediaMimeType ?? null,
          type,
          ...(adminId ? { adminId } : { adminId: null }),
          from,
          contactId,
          conversationId,
          sender,
          sentAt,
        },
        type: QueryTypes.SELECT,
        plain: true,
        transaction,
      },
    )
  }

  async createWhatsappClient(whatsappKey: string, whatsappBusinessPhoneNumberId: string): Promise<WhatsappClient> {
    if (!whatsappKey || !whatsappBusinessPhoneNumberId) {
      throw new Error("WhatsApp credentials not found")
    }
    return new WhatsappClient(whatsappKey, whatsappBusinessPhoneNumberId)
  }
}
