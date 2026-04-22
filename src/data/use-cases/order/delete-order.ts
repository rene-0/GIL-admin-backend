import { IDeleteOrder } from "../../../domain/use-cases/order/delete-order"
import { DeleteOrderRepository } from "../../protocols/order/delete-order-repository"

export class DeleteOrder implements IDeleteOrder {
  constructor(readonly orderRepository: DeleteOrderRepository) {}
  async deleteOrder(request: IDeleteOrder.Request): Promise<IDeleteOrder.Response> {
    return await this.orderRepository.deleteOrder({ orderId: request.id })
  }
}
