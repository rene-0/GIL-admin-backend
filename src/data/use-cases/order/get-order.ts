import { EstablishmentTable } from '../../../domain/models/entities/EstablishmentTable'
import { Admin } from "../../../domain/models/entities/Admin"
import { Contact } from "../../../domain/models/entities/Contact"
import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { Order } from "../../../domain/models/entities/Order"
import { OrderProduct } from "../../../domain/models/entities/OrderProduct"
import { Product } from "../../../domain/models/entities/Product"
import { User } from "../../../domain/models/entities/User"
import { IGetOrder } from "../../../domain/use-cases/order/get-order"
import { GetOrderRepository } from "../../protocols/order/get-order-repository"

export class GetOrder implements IGetOrder {
  constructor(readonly orderRepository: GetOrderRepository) {}
  async getOrder(request: IGetOrder.Request): Promise<IGetOrder.Response> {
    const order = await this.orderRepository.getOrder({ orderId: request.id })

    if (!order) {
      return null
    }

    return new Order(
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
                (ingredient) => new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt),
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
        ? new User(order.user.id, order.user.name, order.user.email, "", order.user.phoneNumber, order.user.createdAt, order.user.updatedAt)
        : undefined,
      order?.admin?.id ? new Admin(order.admin.id, order.admin.name, order.admin.email, "", order.admin.createdAt, order.admin.updatedAt) : undefined,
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
  }
}
