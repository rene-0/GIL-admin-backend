export interface CreateWebhookEventRepository {
  createWebhookEvent(request: CreateWebhookEventRepository.Request): Promise<CreateWebhookEventRepository.Response | null>
}

export namespace CreateWebhookEventRepository {
  export type Request = {
    source?: string
    eventType?: string | null
    payload: unknown
    payloadHash: string
    phoneNumberId?: string | null
    waId?: string | null
    receivedAt?: Date | null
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
