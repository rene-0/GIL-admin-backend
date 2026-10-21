import { ApplicationError } from '../../../domain/errors/application-error'
import { IUpdateOrder } from '../../../domain/use-cases/order/update-order'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { GetOrderRepository } from '../../protocols/order/get-order-repository'
import { UpdateOrderRepository } from '../../protocols/order/update-order-repository'
import { GetTableRepository } from '../../protocols/table/get-table-repository'
import { mapOrder } from './order-mapper'

export class UpdateOrder implements IUpdateOrder {
  constructor(
    readonly updateOrderRepository: UpdateOrderRepository,
    readonly getOrderRepository: GetOrderRepository,
    readonly getConfigurationRepository: GetConfigurationRepository,
    private readonly getTableRepository: GetTableRepository,
  ) {}
  async updateOrder(request: IUpdateOrder.Request): Promise<IUpdateOrder.Response> {
    let address = request.address
    let tableId = request.tableId
    if (request.tableId !== undefined || request.deliveryType !== undefined || request.address !== undefined) {
      const currentOrder = await this.getOrderRepository.getOrder({ orderId: request.orderId })
      if (!currentOrder) {
        return null
      }
      const deliveryType = request.deliveryType ?? currentOrder.deliveryType
      if (request.tableId != null && deliveryType !== 'dine_in') {
        throw new ApplicationError('INVALID_ORDER_TABLE', 'Mesa exige consumo no local.')
      }
      if (request.tableId != null && request.tableId !== currentOrder.table?.id) {
        const table = await this.getTableRepository.getTable({ id: request.tableId })
        if (!table) {
          throw new ApplicationError('TABLE_NOT_FOUND', 'Mesa não encontrada.')
        }
        if (!table.active) {
          throw new ApplicationError('TABLE_UNAVAILABLE', 'Mesa inativa.')
        }
      }
      if (request.deliveryType !== undefined && deliveryType !== 'dine_in') {
        tableId = null
      }
      if (deliveryType === 'dine_in') {
        address = null
      }
    }

    let deliveryFee: number | null | undefined
    if (request.deliveryType === 'delivery') {
      const configuration = await this.getConfigurationRepository.getConfiguration()
      deliveryFee = configuration?.config?.deliveryFee ?? null
    } else if (request.deliveryType === 'takeout' || request.deliveryType === 'dine_in') {
      deliveryFee = null
    }

    const updatedOrderId = await this.updateOrderRepository.updateOrder({
      ...request,
      address,
      tableId,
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
