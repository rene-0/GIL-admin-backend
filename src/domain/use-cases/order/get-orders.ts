import { Order } from "../../models/entities/Order"

export interface IGetOrders {
  getOrders: (request: IGetOrders.Request) => Promise<IGetOrders.Response>
}

export namespace IGetOrders {
  export type Request = {
    offset?: number
    limit?: number
  }

  export type Response = {
    data: Order[]
    total: number
    offset?: number
    limit?: number
  }
}
