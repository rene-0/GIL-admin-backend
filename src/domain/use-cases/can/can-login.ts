export interface ICanLogin {
  canLogin(request: ICanLogin.Request): Promise<ICanLogin.Response>
}

export namespace ICanLogin {
  export type Request = {
    email: string
    password: string
  }

  type Error = {
    error: boolean
    message: string
  }

  export type Response = Error
}
