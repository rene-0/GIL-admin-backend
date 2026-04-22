import { Order } from "../../models/entities/Order"

export interface IGetOrders {
  getOrders: () => Promise<IGetOrders.Response>
}

export namespace IGetOrders {
  export type Response = Order[]
}
