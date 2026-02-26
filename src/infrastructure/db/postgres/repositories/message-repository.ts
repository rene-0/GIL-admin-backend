import { QueryTypes } from "sequelize"
import { SendMessageRepository } from "../../../../data/protocols/message/send-message-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"
import { WhatsappClient } from "../helpers/whatsapp-client"

export class MessageRepository implements SendMessageRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async sendMessage(request: SendMessageRepository.Request): Promise<any> {
    const whatsappClient = await this.createWhatsappClient()
    const whatsappMessage = await whatsappClient.sendMessage({ to: request.to, body: request.content })
    return await this.createMessage({ id: whatsappMessage.messages[0].id, content: request.content, type: "text", adminId: request.adminId })
  }

  /**
   * DO NOT create a message using this method, use sendMessage instead
   */
  private async createMessage({
    id,
    content,
    type,
    adminId,
  }: MessageRepository.CreateMessage.Request): Promise<MessageRepository.CreateMessage.Response> {
    return await this.sequelize.query<MessageRepository.CreateMessage.Response>(
      'insert into "Messages" (id, content, type, "adminId", from) values (:id, :content, :type, :adminId, :from) returning *',
      {
        replacements: {
          id,
          content,
          type,
          adminId,
          from: process.env.WB_PHONE_ID,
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
    return new WhatsappClient(process.env.WB_ACCESS_TOKEN, process.env.WB_ACCOUNT_ID)
  }
}

namespace MessageRepository {
  export namespace CreateMessage {
    export type Request = {
      id: string
      content: string
      type: string
      adminId: string
    }

    export type Response = {
      id: string
      content: string
      type: string
      adminId: string
      contactId: string
      createdAt: string
      updatedAt: string
    }
  }
}
