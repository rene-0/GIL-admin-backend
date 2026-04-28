export interface FindContactByIdRepository {
  findContactById(request: FindContactByIdRepository.Request): Promise<FindContactByIdRepository.Response | null>
}

export namespace FindContactByIdRepository {
  export type Request = {
    id: string
  }

  export type Response = {
    id: string
    name: string
    phoneNumber: string
    createdAt: Date
    updatedAt: Date
  }
}
