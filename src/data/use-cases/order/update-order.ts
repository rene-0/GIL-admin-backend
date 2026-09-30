import { EstablishmentTable } from '../../../domain/models/entities/EstablishmentTable'
import { ApplicationError } from '../../../domain/errors/application-error'
import { Admin } from '../../../domain/models/entities/Admin'
import { Contact } from '../../../domain/models/entities/Contact'
import { Ingredient } from '../../../domain/models/entities/Ingredient'
import { Order } from '../../../domain/models/entities/Order'
import { OrderProduct } from '../../../domain/models/entities/OrderProduct'
import { Product } from '../../../domain/models/entities/Product'
import { User } from '../../../domain/models/entities/User'
import { IUpdateOrder } from '../../../domain/use-cases/order/update-order'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { GetOrderRepository } from '../../protocols/order/get-order-repository'
import { UpdateOrderRepository } from '../../protocols/order/update-order-repository'
import { GetTableRepository } from '../../protocols/table/get-table-repository'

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
      if (request.tableId != null && request.tableId !== currentOrder.tableId) {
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

    const orderModel = new Order(
      order.id,
      order.status,
      order.orderProducts.map(
        (orderProduct) =>
          new OrderProduct(
            orderProduct.id,
            order.id,
            new Product(
              orderProduct.product.id,
              orderProduct.product.name,
              orderProduct.product.price,
              orderProduct.product.ingredients.map((ingredient) => new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)),
              orderProduct.product.createdAt,
              orderProduct.product.updatedAt,
              orderProduct.product.active,
            ),
            orderProduct.quantity,
            orderProduct.paidPrice,
            orderProduct.createdAt,
            orderProduct.updatedAt,
          ),
      ),
      order.createdAt,
      order.updatedAt,
      order.paymentType,
      order.address,
      order.deliveryType,
      order.deliveryFee,
      order?.user?.id
        ? new User(order.user.id, order.user.name, order.user.email, '', order.user.phoneNumber, order.user.createdAt, order.user.updatedAt)
        : undefined,
      order?.admin?.id ? new Admin(order.admin.id, order.admin.name, order.admin.email, '', order.admin.createdAt, order.admin.updatedAt) : undefined,
      order?.contact?.id
        ? new Contact(
            order.contact.id,
            order.contact.name,
            order.contact.phoneNumber,
            order.contact.lastMessageAt,
            order.contact.createdAt,
            order.contact.updatedAt,
          )
        : undefined,
      order.table
        ? new EstablishmentTable(order.table.id, order.table.name, order.table.active, order.table.createdAt, order.table.updatedAt)
        : null,
    )
    SocketIoHelper.instance.io.emit('update-order', orderModel.toJson())
    return orderModel
  }
}
