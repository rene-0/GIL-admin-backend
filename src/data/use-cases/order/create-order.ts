import { ICreateOrder } from '../../../domain/use-cases/order/create-order'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { CreateOrderRepository } from '../../protocols/order/create-order-repository'
import { GetOrderRepository } from '../../protocols/order/get-order-repository'
import { mapOrder } from './order-mapper'

export class CreateOrder implements ICreateOrder {
  constructor(
    private readonly orderRepository: CreateOrderRepository & GetOrderRepository,
    private readonly getConfigurationRepository: GetConfigurationRepository,
  ) {}
  async createOrder(request: ICreateOrder.Request): Promise<ICreateOrder.Response> {
    const configuration = await this.getConfigurationRepository.getConfiguration()
    const deliveryFee = request.deliveryType === 'delivery' ? (configuration?.config?.deliveryFee ?? null) : null

    const createdOrder = await this.orderRepository.createOrder({
      adminId: request.adminId,
      status: 'pending',
      products: request.products,
      conversationId: request?.conversationId,
      contactId: request?.contactId,
      address: request.address,
      paymentType: request.paymentType,
      deliveryType: request.deliveryType,
      deliveryFee,
    })

    if (!createdOrder) {
      return
    }

    const order = await this.orderRepository.getOrder({ orderId: createdOrder.id })
    if (!order) {
      return
    }

    const orderModel = mapOrder(order)

    SocketIoHelper.instance.io.emit('new-order', orderModel.toJson())

    return orderModel
  }
}
