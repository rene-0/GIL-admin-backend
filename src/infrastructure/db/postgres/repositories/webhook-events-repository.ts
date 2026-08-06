import { QueryTypes, Transaction } from "sequelize"
import { CreateWebhookEventRepository } from "../../../../data/protocols/whatsapp/create-webhook-event"
import { FindWebhookEventByIdRepository } from "../../../../data/protocols/whatsapp/find-webhook-event-by-id"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class WebhookEventsRepository implements CreateWebhookEventRepository, FindWebhookEventByIdRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async createWebhookEvent({
    source = "whatsapp",
    eventType,
    payload,
    payloadHash,
    phoneNumberId = null,
    waId = null,
    receivedAt = null,
  }: CreateWebhookEventRepository.Request): Promise<CreateWebhookEventRepository.Response | null> {
    return await this.sequelize.query<CreateWebhookEventRepository.Response>(
      `
        insert into "webhook_events"
          (source, event_type, payload, payload_hash, received_at, created_at)
        values
          (:source, :eventType, :payload::jsonb, :payloadHash, coalesce(:receivedAt, NOW()), NOW())
        returning
          id,
          source,
          event_type as "eventType",
          payload,
          payload_hash as "payloadHash",
          phone_number_id as "phoneNumberId",
          wa_id as "waId",
          received_at as "receivedAt",
          created_at as "createdAt"
      `,
      {
        replacements: {
          source,
          eventType,
          payload,
          payloadHash,
          phoneNumberId,
          waId,
          receivedAt,
        },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )
  }

  async findWebhookEventById(
    { id }: FindWebhookEventByIdRepository.Request,
    transaction: Transaction,
  ): Promise<FindWebhookEventByIdRepository.Response | null> {
    return await this.sequelize.query<FindWebhookEventByIdRepository.Response>(
      `
        select
          id,
          source,
          event_type as "eventType",
          payload,
          payload_hash as "payloadHash",
          phone_number_id as "phoneNumberId",
          wa_id as "waId",
          received_at as "receivedAt",
          created_at as "createdAt"
        from "webhook_events"
        where id = :id
      `,
      {
        replacements: { id },
        type: QueryTypes.SELECT,
        plain: true,
        transaction,
      },
    )
  }
}
