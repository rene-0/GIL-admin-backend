export interface ICanCreateOrder {
  canCreateOrder(request: ICanCreateOrder.Request): Promise<ICanCreateOrder.Response>
}

export namespace ICanCreateOrder {
  export type Request = {
    contactId: string
  }

  type Error = {
    message: string
  }

  export type Response = true | Error
}
