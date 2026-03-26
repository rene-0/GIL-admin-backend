export interface FindContactByPhoneNumberRepository {
  findContactByPhoneNumber(request: FindContactByPhoneNumberRepository.Request): Promise<FindContactByPhoneNumberRepository.Response>
}

export namespace FindContactByPhoneNumberRepository {
  export type Request = {
    phoneNumber: string
  }

  export type Response = {
    id: string
    name: string
    phoneNumber: string
    createdAt: Date
    updatedAt: Date
  } | null
}
