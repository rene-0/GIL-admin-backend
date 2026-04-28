import { QueryTypes, Transaction } from "sequelize"
import { CreateConversationRepository } from "../../../../data/protocols/conversation/create-conversation-repository"
import { DeleteConversationRepository } from "../../../../data/protocols/conversation/delete-conversation-repository"
import { FindConversationByContactIdRepository } from "../../../../data/protocols/conversation/find-conversation-by-contact-id"
import { FindConversationByIdRepository } from "../../../../data/protocols/conversation/find-conversation-by-id"
import { FindOrCreateConversationRepository } from "../../../../data/protocols/conversation/find-or-create-conversation"
import { GetConversationsRepository } from "../../../../data/protocols/conversation/get-conversations-repository"
import { UpdateConversationRepository } from "../../../../data/protocols/conversation/update-conversation-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"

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
    { contactId, adminId, status }: FindOrCreateConversationRepository.Request,
    transaction?: Transaction,
  ): Promise<FindOrCreateConversationRepository.Response | null> {
    const existingConversation = await this.findConversationByContactId({ contactId }, transaction)
    // console.log("existingConversation", existingConversation)
    if (existingConversation && existingConversation.status === "open") {
      return existingConversation
    }
    return await this.createConversation({ contactId, adminId, status }, transaction)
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

  async findConversationById({ id }: FindConversationByIdRepository.Request): Promise<FindConversationByIdRepository.Response | null> {
    return await this.sequelize.query<FindConversationByIdRepository.Response>(
      'select id, "contactId", "adminId", status, mode, "createdAt", "updatedAt" from "Conversations" where id = :id',
      {
        replacements: {
          id,
        },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )
  }

  async findConversationByContactId(
    { contactId }: FindConversationByContactIdRepository.Request,
    transaction?: Transaction,
  ): Promise<FindConversationByContactIdRepository.Response | null> {
    return await this.sequelize.query<FindConversationByContactIdRepository.Response>(
      'select id, "contactId", "adminId", status, mode, "createdAt", "updatedAt" from "Conversations" where "contactId" = :contactId order by "createdAt" desc',
      {
        replacements: {
          contactId,
        },
        type: QueryTypes.SELECT,
        plain: true,
        transaction,
      },
    )
  }

  async getConversations(): Promise<GetConversationsRepository.Response> {
    return await this.sequelize.query<GetConversationsRepository.ConversationRow>(
      `
      select id, "contactId", "adminId", status, mode, "createdAt", "updatedAt"
      from "Conversations"
      order by "createdAt" desc
    `,
      {
        type: QueryTypes.SELECT,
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
