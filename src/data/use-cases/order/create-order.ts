import { ApplicationError } from '../../../domain/errors/application-error'
import { ICreateOrder } from '../../../domain/use-cases/order/create-order'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { CreateOrderRepository } from '../../protocols/order/create-order-repository'
import { GetOrderRepository } from '../../protocols/order/get-order-repository'
import { GetTableRepository } from '../../protocols/table/get-table-repository'
import { mapOrder } from './order-mapper'

export class CreateOrder implements ICreateOrder {
  constructor(
    private readonly orderRepository: CreateOrderRepository & GetOrderRepository,
    private readonly getConfigurationRepository: GetConfigurationRepository,
    private readonly getTableRepository: GetTableRepository,
  ) {}

  async createOrder(request: ICreateOrder.Request): Promise<ICreateOrder.Response> {
    if (!request.adminId && (request.tableId != null || request.deliveryType === 'dine_in')) {
      throw new ApplicationError('AI_TABLE_ASSIGNMENT_FORBIDDEN', 'Apenas um atendente pode atribuir mesas.')
    }
    if (request.tableId != null && request.deliveryType !== 'dine_in') {
      throw new ApplicationError('INVALID_ORDER_TABLE', 'Mesa exige consumo no local.')
    }
    if (request.tableId != null) {
      const table = await this.getTableRepository.getTable({ id: request.tableId })
      if (!table) {
        throw new ApplicationError('TABLE_NOT_FOUND', 'Mesa não encontrada.')
      }
      if (!table.active) {
        throw new ApplicationError('TABLE_UNAVAILABLE', 'Mesa inativa.')
      }
    }

    const configuration = await this.getConfigurationRepository.getConfiguration()
    const deliveryFee = request.deliveryType === 'delivery' ? (configuration?.config?.deliveryFee ?? null) : null

    const createdOrder = await this.orderRepository.createOrder({
      adminId: request.adminId,
      status: 'pending',
      products: request.products,
      conversationId: request?.conversationId,
      contactId: request?.contactId,
      address: request.deliveryType === 'dine_in' ? null : request.address,
      tableId: request.tableId ?? null,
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
