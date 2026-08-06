import { Transaction } from "sequelize"

export interface FindWebhookEventByIdRepository {
  findWebhookEventById(
    request: FindWebhookEventByIdRepository.Request,
    transaction: Transaction,
  ): Promise<FindWebhookEventByIdRepository.Response | null>
}

export namespace FindWebhookEventByIdRepository {
  export type Request = {
    id: string
  }

  export type Response = {
    id: string
    source: string
    eventType: string | null
    payload: unknown
    payloadHash: string
    phoneNumberId: string | null
    waId: string | null
    receivedAt: Date
    createdAt: Date
  }
}
