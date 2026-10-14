import { mapOrder } from './order-mapper'
import { IGetOrder } from "../../../domain/use-cases/order/get-order"
import { GetOrderRepository } from "../../protocols/order/get-order-repository"

export class GetOrder implements IGetOrder {
  constructor(readonly orderRepository: GetOrderRepository) {}
  async getOrder(request: IGetOrder.Request): Promise<IGetOrder.Response> {
    const order = await this.orderRepository.getOrder({ orderId: request.id })

    if (!order) {
      return null
    }

    return mapOrder(order)
  }
}
