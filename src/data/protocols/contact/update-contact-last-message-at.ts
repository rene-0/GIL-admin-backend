import { Transaction } from "sequelize"

export interface UpdateContactLastMessageAtRepository {
  updateContactLastMessageAt(
    request: UpdateContactLastMessageAtRepository.Request,
    transaction?: Transaction,
  ): Promise<UpdateContactLastMessageAtRepository.Response | null>
}

export namespace UpdateContactLastMessageAtRepository {
  export type Request = {
    id: string
    lastMessageAt: Date | null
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
