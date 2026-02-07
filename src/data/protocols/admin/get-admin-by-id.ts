import { Admin } from "../../../domain/models/entities/Admin"

export interface GetAdminByIdRepository {
  getAdminById: (request: GetAdminByIdRepository.Request) => Promise<GetAdminByIdRepository.Response>
}

export namespace GetAdminByIdRepository {
  export type Request = {
    id: string
  }

  export type Response = {
    id: Admin["id"]
    name: Admin["name"]
    email: Admin["email"]
    createdAt: string
    updatedAt: string
  }
}
