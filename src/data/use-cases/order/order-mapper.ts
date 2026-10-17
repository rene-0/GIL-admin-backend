import { Admin } from '../../../domain/models/entities/Admin'
import { Contact } from '../../../domain/models/entities/Contact'
import { EstablishmentTable } from '../../../domain/models/entities/EstablishmentTable'
import { Ingredient } from '../../../domain/models/entities/Ingredient'
import { Order } from '../../../domain/models/entities/Order'
import { OrderProduct } from '../../../domain/models/entities/OrderProduct'
import { Product } from '../../../domain/models/entities/Product'
import { User } from '../../../domain/models/entities/User'
import { OrderRecord } from '../../protocols/order/order-record'

export const mapOrder = (order: OrderRecord): Order =>
  new Order(
    order.id,
    order.status,
    order.orderProducts.map(
      (item) =>
        new OrderProduct(
          item.id,
          order.id,
          new Product(
            item.product.id,
            item.product.name,
            item.product.price,
            item.product.ingredients.map((ingredient) => new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)),
            item.product.createdAt,
            item.product.updatedAt,
            item.product.active,
            item.product.type,
            item.product.stockItemId,
          ),
          item.quantity,
          item.pricePaid,
          item.createdAt,
          item.updatedAt,
          item.modifications,
          item.consumptions,
        ),
    ),
    order.createdAt,
    order.updatedAt,
    order.paymentType,
    order.address,
    order.deliveryType,
    order.deliveryFee,
    order.user?.id
      ? new User(order.user.id, order.user.name, order.user.email, '', order.user.phoneNumber, order.user.createdAt, order.user.updatedAt)
      : undefined,
    order.admin?.id ? new Admin(order.admin.id, order.admin.name, order.admin.email, '', order.admin.createdAt, order.admin.updatedAt) : undefined,
    order.contact?.id
      ? new Contact(
          order.contact.id,
          order.contact.name,
          order.contact.phoneNumber,
          order.contact.lastMessageAt,
          order.contact.createdAt,
          order.contact.updatedAt,
        )
      : undefined,
    order.table?.id ? new EstablishmentTable(order.table.id, order.table.name, order.table.active, order.table.createdAt, order.table.updatedAt) : null,
    order.returnToStock,
  )
