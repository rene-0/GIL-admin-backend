import { QueryTypes } from "sequelize"
import { CreateMessageRepository } from "../../../../data/protocols/message/create-message-repository"
import { FindContactMessagesRepository } from "../../../../data/protocols/message/find-contact-messages-repository"
import { SendMessageRepository } from "../../../../data/protocols/message/send-message-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"
import { WhatsappClient } from "../helpers/whatsapp-client"

export class MessageRepository implements SendMessageRepository, CreateMessageRepository, FindContactMessagesRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async findContactMessages(request: FindContactMessagesRepository.Request): Promise<FindContactMessagesRepository.Response> {
    const offset = request.offset && request.offset >= 0 ? request.offset : 0
    const limit = request.limit && request.limit > 0 ? request.limit : 20

    return await this.sequelize.query<FindContactMessagesRepository.Response[0]>(
      `select
          id,
          content,
          type,
          "from",
          "contactId",
          "adminId",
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

  async sendMessage(request: SendMessageRepository.Request): Promise<SendMessageRepository.Response> {
    const whatsappClient = await this.createWhatsappClient()
    const whatsappMessage = await whatsappClient.sendMessage({ to: request.to, body: request.content })
    return await this.createMessage({
      id: whatsappMessage.messages[0].id,
      content: request.content,
      type: "text",
      adminId: request.adminId,
      from: process.env.WB_PHONE_ID!,
      contactId: request.contactId,
    })
  }

  async createMessage({ id, content, type, adminId, from, contactId }: CreateMessageRepository.Request): Promise<CreateMessageRepository.Response> {
    return await this.sequelize.query<CreateMessageRepository.Response>(
      'insert into "Messages" (id, content, type, "adminId", "from", "contactId") values (:id, :content, :type, :adminId, :from, :contactId) returning *',
      {
        replacements: {
          id,
          content,
          type,
          adminId,
          from,
          contactId,
        },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )
  }

  async createWhatsappClient(): Promise<WhatsappClient> {
    if (!process.env.WB_ACCESS_TOKEN || !process.env.WB_ACCOUNT_ID || !process.env.WB_PHONE_ID) {
      throw new Error("WhatsApp credentials not found")
    }
    return new WhatsappClient(process.env.WB_ACCESS_TOKEN, process.env.WB_PHONE_ID)
  }
}
