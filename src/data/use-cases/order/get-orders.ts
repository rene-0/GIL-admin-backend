import { IGetOrders } from '../../../domain/use-cases/order/get-orders'
import { GetOrdersRepository } from '../../protocols/order/get-orders-repository'
import { mapOrder } from './order-mapper'

export class GetOrders implements IGetOrders {
  constructor(readonly orderRepository: GetOrdersRepository) {}

  async getOrders({ offset, limit }: IGetOrders.Request): Promise<IGetOrders.Response> {
    const orders = await this.orderRepository.getOrders({ offset, limit })

    return {
      data: orders.data.map(mapOrder),
      total: orders.total,
      offset: orders.offset,
      limit: orders.limit,
    }
  }
}
