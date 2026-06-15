import { Admin } from "../../../domain/models/entities/Admin"

export interface UpdateAdminRepository {
  updateAdmin: (request: UpdateAdminRepository.Request) => Promise<UpdateAdminRepository.Response>
}

export namespace UpdateAdminRepository {
  export type Request = {
    id: Admin["id"]
    name?: Admin["name"]
    email?: Admin["email"]
    password?: Admin["password"]
    failedAttempts?: number
  }

  export type Response = {
    id: Admin["id"]
    name: Admin["name"]
    email: Admin["email"]
    createdAt: string
    updatedAt: string
    failedAttempts?: number
  }
}
