import { Message } from "../../../domain/models/entities/Message"

export interface CreateMessageRepository {
  createMessage(request: CreateMessageRepository.Request): Promise<CreateMessageRepository.Response>
}

export namespace CreateMessageRepository {
  export type Request = {
    id: string
    content: string
    type: string
    adminId: string
    from: string
    contactId: string
  }

  export type Response = Message
}
