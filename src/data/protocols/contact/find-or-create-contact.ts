import { Transaction } from "sequelize"

export interface FindOrCreateContactRepository {
  findOrCreateContact(
    request: FindOrCreateContactRepository.Request,
    transaction?: Transaction,
  ): Promise<FindOrCreateContactRepository.Response | null>
}

export namespace FindOrCreateContactRepository {
  export type Request = {
    name: string
    phoneNumber: string
  }

  export type Response = {
    id: string
    name: string
    phoneNumber: string
    lastMessageAt: string
    createdAt: Date
    updatedAt: Date
  }
}
