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
    lastMessageAt: string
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
