export interface IDeleteOrder {
  deleteOrder: (request: IDeleteOrder.Request) => Promise<IDeleteOrder.Response>
}

export namespace IDeleteOrder {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
