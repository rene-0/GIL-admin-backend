import { Admin } from "../../../domain/models/entities/Admin"

export interface FindAdminByEmailRepository {
  findAdminByEmail: (request: FindAdminByEmailRepository.Request) => Promise<FindAdminByEmailRepository.Response>
}

export namespace FindAdminByEmailRepository {
  export type Request = {
    email: Admin["email"]
  }

  export type Response = {
    id: Admin["id"]
    name: Admin["name"]
    email: Admin["email"]
    password: Admin["password"]
    failedAttempts?: number
    createdAt: string
    updatedAt: string
  } | null
}
