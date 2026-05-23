import { Transaction } from "sequelize"

export interface FindContactByPhoneNumberRepository {
  findContactByPhoneNumber(
    request: FindContactByPhoneNumberRepository.Request,
    transaction?: Transaction,
  ): Promise<FindContactByPhoneNumberRepository.Response | null>
}

export namespace FindContactByPhoneNumberRepository {
  export type Request = {
    phoneNumber: string
  }

  export type Response = {
    id: string
    name: string
    phoneNumber: string
    lastMessageAt: Date | null
    createdAt: Date
    updatedAt: Date
  }
}
