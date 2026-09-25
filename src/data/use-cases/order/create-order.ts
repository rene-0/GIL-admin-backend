import { Admin } from '../../../domain/models/entities/Admin'
import { Contact } from '../../../domain/models/entities/Contact'
import { Ingredient } from '../../../domain/models/entities/Ingredient'
import { Order } from '../../../domain/models/entities/Order'
import { OrderProduct } from '../../../domain/models/entities/OrderProduct'
import { Product } from '../../../domain/models/entities/Product'
import { User } from '../../../domain/models/entities/User'
import { ICreateOrder } from '../../../domain/use-cases/order/create-order'
import { SocketIoHelper } from '../../../presentation/helpers/SocketIoHelper'
import { GetConfigurationRepository } from '../../protocols/configuration/get-configuration-repository'
import { CreateOrderRepository } from '../../protocols/order/create-order-repository'
import { GetOrderRepository } from '../../protocols/order/get-order-repository'

export class CreateOrder implements ICreateOrder {
  constructor(
    private readonly orderRepository: CreateOrderRepository &
      GetOrderRepository,
    private readonly getConfigurationRepository: GetConfigurationRepository,
  ) {}
  async createOrder(
    request: ICreateOrder.Request,
  ): Promise<ICreateOrder.Response> {
    const configuration =
      await this.getConfigurationRepository.getConfiguration()
    const deliveryFee =
      request.deliveryType === 'delivery'
        ? (configuration?.config?.deliveryFee ?? null)
        : null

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

    const order = await this.orderRepository.getOrder({
      orderId: createdOrder.id,
    })
    if (!order) {
      return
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

    SocketIoHelper.instance.io.emit('new-order', orderModel.toJson())

    return orderModel
  }
}
