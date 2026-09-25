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

export class UpdateOrder implements IUpdateOrder {
  constructor(
    readonly updateOrderRepository: UpdateOrderRepository,
    readonly getOrderRepository: GetOrderRepository,
    readonly getConfigurationRepository: GetConfigurationRepository,
  ) {}
  async updateOrder(
    request: IUpdateOrder.Request,
  ): Promise<IUpdateOrder.Response> {
    const configuration = request.deliveryType
      ? await this.getConfigurationRepository.getConfiguration()
      : null
    const deliveryFee =
      request.deliveryType === 'delivery'
        ? (configuration?.config?.deliveryFee ?? null)
        : null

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
              orderProduct.product.ingredients.map(
                (ingredient) =>
                  new Ingredient(
                    ingredient.id,
                    ingredient.name,
                    ingredient.createdAt,
                    ingredient.updatedAt,
                  ),
              ),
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
        ? new User(
            order.user.id,
            order.user.name,
            order.user.email,
            '',
            order.user.phoneNumber,
            order.user.createdAt,
            order.user.updatedAt,
          )
        : undefined,
      order?.admin?.id
        ? new Admin(
            order.admin.id,
            order.admin.name,
            order.admin.email,
            '',
            order.admin.createdAt,
            order.admin.updatedAt,
          )
        : undefined,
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
    )
    SocketIoHelper.instance.io.emit('update-order', orderModel.toJson())
    return orderModel
  }
}
