import { Admin } from "../../models/entities/Admin"

export interface IAuthentication {
  authenticate: (request: IAuthentication.Request) => Promise<IAuthentication.Response>
}

export namespace IAuthentication {
  export type Request = {
    email: string
    password: string
  }

  type AccessToken = {
    token: string
    expiresIn: number
  }

  export type Response = {
    id: string
    email: Admin["email"]
    name: Admin["name"]
    password?: never
    accessToken: AccessToken
    refreshToken: string
    error: false
  } | null
}
