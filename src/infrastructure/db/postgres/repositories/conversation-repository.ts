import { QueryTypes, Transaction } from "sequelize"
import { CreateConversationRepository } from "../../../../data/protocols/conversation/create-conversation-repository"
import { DeleteConversationRepository } from "../../../../data/protocols/conversation/delete-conversation-repository"
import { FindConversationByContactIdRepository } from "../../../../data/protocols/conversation/find-conversation-by-contact-id"
import { FindConversationByIdRepository } from "../../../../data/protocols/conversation/find-conversation-by-id"
import { FindOrCreateConversationRepository } from "../../../../data/protocols/conversation/find-or-create-conversation"
import { GetConversationsRepository } from "../../../../data/protocols/conversation/get-conversations-repository"
import { UpdateConversationRepository } from "../../../../data/protocols/conversation/update-conversation-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"

// Should be Conversation instead of Conversations
export class ConversationsRepository
  implements
    CreateConversationRepository,
    FindConversationByIdRepository,
    FindConversationByContactIdRepository,
    FindOrCreateConversationRepository,
    GetConversationsRepository,
    UpdateConversationRepository,
    DeleteConversationRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async findOrCreateConversation(
    { contactId, adminId, mode, status }: FindOrCreateConversationRepository.Request,
    transaction?: Transaction,
  ): Promise<FindOrCreateConversationRepository.Response | null> {
    const existingConversation = await this.findConversationByContactId({ contactId }, transaction)
    if (existingConversation && existingConversation.status === "open") {
      return existingConversation
    }
    return await this.createConversation({ contactId, adminId, mode, status }, transaction)
  }

  async createConversation(
    { contactId, adminId, status, mode }: CreateConversationRepository.Request,
    transaction?: Transaction,
  ): Promise<CreateConversationRepository.Response | null> {
    return await this.sequelize.query<CreateConversationRepository.Response>(
      'insert into "Conversations" ("contactId", "adminId", status, mode, "createdAt", "updatedAt") values (:contactId, :adminId, :status, :mode, NOW(), NOW()) returning id, "contactId", "adminId", status, mode, "createdAt", "updatedAt"',
      {
        replacements: {
          contactId,
          ...(adminId ? { adminId } : { adminId: null }),
          status: status || "open",
          mode: mode || "ai",
        },
        type: QueryTypes.SELECT,
        plain: true,
        transaction,
      },
    )
  }

  async findConversationById(
    { id }: FindConversationByIdRepository.Request,
    transaction: Transaction,
  ): Promise<FindConversationByIdRepository.Response | null> {
    return await this.sequelize.query<FindConversationByIdRepository.Response>(
      `select
          c.id,
          c."contactId",
          c."adminId",
          c.status,
          c.mode,
          c."createdAt",
          c."updatedAt",
          co."id" as "contact.id",
          co."name" as "contact.name",
          co."phoneNumber" as "contact.phoneNumber",
          co."lastMessageAt" as "contact.lastMessageAt",
          co."createdAt" as "contact.createdAt",
          co."updatedAt" as "contact.updatedAt",
          m.id as "latestMessage.id",
          m.content as "latestMessage.content",
          m.type as "latestMessage.type",
          m."from" as "latestMessage.from",
          m."contactId" as "latestMessage.contactId",
          m."adminId" as "latestMessage.adminId",
          m."conversationId" as "latestMessage.conversationId",
          m.sender as "latestMessage.sender",
          m."sentAt" as "latestMessage.sentAt",
          m."createdAt" as "latestMessage.createdAt",
          m."updatedAt" as "latestMessage.updatedAt"
        from "Conversations" c
        inner join "Contacts" co on (co.id = c."contactId")
        left join lateral (
          select
            id,
            content,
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
          where "conversationId" = c.id
          order by "sentAt" desc, id desc
          limit 1
        ) m on true
        where c.id = :id
      `,
      {
        replacements: {
          id,
        },
        type: QueryTypes.SELECT,
        plain: true,
        nest: true,
        transaction,
      },
    )
  }

  async findConversationByContactId(
    { contactId }: FindConversationByContactIdRepository.Request,
    transaction?: Transaction,
  ): Promise<FindConversationByContactIdRepository.Response | null> {
    return await this.sequelize.query<FindConversationByContactIdRepository.Response>(
      `select
          c.id,
          c."contactId",
          c."adminId",
          c.status,
          c.mode,
          c."createdAt",
          c."updatedAt",
          co."id" as "contact.id",
          co."name" as "contact.name",
          co."phoneNumber" as "contact.phoneNumber",
          co."lastMessageAt" as "contact.lastMessageAt",
          co."createdAt" as "contact.createdAt",
          co."updatedAt" as "contact.updatedAt",
          m.id as "latestMessage.id",
          m.content as "latestMessage.content",
          m.type as "latestMessage.type",
          m."from" as "latestMessage.from",
          m."contactId" as "latestMessage.contactId",
          m."adminId" as "latestMessage.adminId",
          m."conversationId" as "latestMessage.conversationId",
          m.sender as "latestMessage.sender",
          m."sentAt" as "latestMessage.sentAt",
          m."createdAt" as "latestMessage.createdAt",
          m."updatedAt" as "latestMessage.updatedAt"
        from "Conversations" c
        inner join "Contacts" co on (co.id = c."contactId")
        left join lateral (
          select
            id,
            content,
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
          where "conversationId" = c.id
          order by "sentAt" desc, id desc
          limit 1
        ) m on true
        where c."contactId" = :contactId
        order by c."createdAt" desc
      `,
      {
        replacements: {
          contactId,
        },
        type: QueryTypes.SELECT,
        plain: true,
        nest: true,
        transaction,
      },
    )
  }

  async getConversations(status?: GetConversationsRepository.Status): Promise<GetConversationsRepository.Response> {
    const whereClause = status ? "where status = :status" : ""
    const replacements = status ? { status } : {}

    return await this.sequelize.query<GetConversationsRepository.ConversationRow>(
      `select 
          c.id,
          c."contactId",
          c."adminId",
          c.status,
          c.mode,
          c."createdAt",
          c."updatedAt",
          co."id" as "contact.id",
          co."name" as "contact.name",
          co."phoneNumber" as "contact.phoneNumber",
          co."lastMessageAt" as "contact.lastMessageAt",
          co."createdAt" as "contact.createdAt",
          co."updatedAt" as "contact.updatedAt",
          m.id as "latestMessage.id",
          m.content as "latestMessage.content",
          m.type as "latestMessage.type",
          m."from" as "latestMessage.from",
          m."contactId" as "latestMessage.contactId",
          m."adminId" as "latestMessage.adminId",
          m."conversationId" as "latestMessage.conversationId",
          m.sender as "latestMessage.sender",
            m."sentAt" as "latestMessage.sentAt",
            m."createdAt" as "latestMessage.createdAt",
            m."updatedAt" as "latestMessage.updatedAt"
        from "Conversations" c
        inner join "Contacts" co on (co.id = c."contactId")
        left join lateral (
          select
            id,
            content,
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
          where "conversationId" = c.id
          order by "sentAt" desc, id desc
          limit 1
        ) m on true
        ${whereClause}
        order by c."createdAt" desc
    `,
      {
        replacements,
        type: QueryTypes.SELECT,
        nest: true,
      },
    )
  }

  async updateConversation({
    id,
    contactId,
    adminId,
    status,
    mode,
  }: UpdateConversationRepository.Request): Promise<UpdateConversationRepository.Response | null> {
    const setParts = []
    const replacements: any = { id }

    if (contactId !== undefined) {
      setParts.push('"contactId" = :contactId')
      replacements.contactId = contactId
    }
    if (adminId !== undefined) {
      setParts.push('"adminId" = :adminId')
      replacements.adminId = adminId
    }
    if (status !== undefined) {
      setParts.push("status = :status")
      replacements.status = status
    }
    if (mode !== undefined) {
      setParts.push("mode = :mode")
      replacements.mode = mode
    }

    setParts.push('"updatedAt" = NOW()')

    const query = `
      update "Conversations"
      set ${setParts.join(", ")}
      where id = :id
      returning id, "contactId", "adminId", status, mode, "createdAt", "updatedAt"
    `

    return await this.sequelize.query<UpdateConversationRepository.Response>(query, {
      replacements,
      type: QueryTypes.SELECT,
      plain: true,
    })
  }

  async deleteConversation({ id }: DeleteConversationRepository.Request): Promise<DeleteConversationRepository.Response | null> {
    const result = await this.sequelize.query('delete from "Conversations" where id = :id', {
      replacements: {
        id,
      },
      type: QueryTypes.DELETE,
    })
    return Array.isArray(result) && result[1] > 0
  }
}
