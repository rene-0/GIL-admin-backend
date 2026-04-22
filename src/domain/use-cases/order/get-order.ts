import { Order } from "../../models/entities/Order"

export interface IGetOrder {
  getOrder: (request: IGetOrder.Request) => Promise<IGetOrder.Response>
}

export namespace IGetOrder {
  export type Request = {
    id: string
  }

  export type Response = Order | null
}
