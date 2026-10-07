import { mapOrder } from './order-mapper'
import { IUpdateOrder } from '../../../domain/use-cases/order/update-order'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { GetOrderRepository } from '../../protocols/order/get-order-repository'
import { UpdateOrderRepository } from '../../protocols/order/update-order-repository'

export class UpdateOrder implements IUpdateOrder {
  constructor(
    readonly updateOrderRepository: UpdateOrderRepository,
    readonly getOrderRepository: GetOrderRepository,
    readonly getConfigurationRepository: GetConfigurationRepository,
  ) {}
  async updateOrder(request: IUpdateOrder.Request): Promise<IUpdateOrder.Response> {
    let deliveryFee: number | null | undefined
    if (request.deliveryType === 'delivery') {
      const configuration = await this.getConfigurationRepository.getConfiguration()
      deliveryFee = configuration?.config?.deliveryFee ?? null
    } else if (request.deliveryType === 'takeout') {
      deliveryFee = null
    }

    const updatedOrderId = await this.updateOrderRepository.updateOrder({
      ...request,
      deliveryFee,
    })

    if (!updatedOrderId) {
      return null
    }

    const order = await this.getOrderRepository.getOrder({
      orderId: updatedOrderId,
    })

    if (!order) {
      return null
    }

    const orderModel = mapOrder(order)

    SocketIoHelper.instance.io.emit('update-order', orderModel.toJson())
    return orderModel
  }
}
