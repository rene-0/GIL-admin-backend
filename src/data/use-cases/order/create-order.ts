import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { Order } from "../../../domain/models/entities/Order"
import { OrderProduct } from "../../../domain/models/entities/OrderProduct"
import { Product } from "../../../domain/models/entities/Product"
import { ICreateOrder } from "../../../domain/use-cases/order/create-order"
import { CreateOrderRepository } from "../../protocols/order/create-order-repository"
import { GetOrderRepository } from "../../protocols/order/get-order-repository"

export class CreateOrder implements ICreateOrder {
  constructor(
    private readonly createOrderRepository: CreateOrderRepository,
    readonly getOrderRepository: GetOrderRepository,
  ) {}
  async createOrder(request: ICreateOrder.Request): Promise<ICreateOrder.Response> {
    const createdOrder = await this.createOrderRepository.createOrder({
      userId: request.adminId,
      status: "pending",
      products: request.products,
      conversationId: request?.conversationId,
      contactId: request?.contactId,
    })

    if (!createdOrder) {
      return
    }

    const order = await this.getOrderRepository.getOrder({ orderId: createdOrder.id })
    if (!order) {
      return
    }

    // Return a basic Order object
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
            ),
            orderProduct.quantity,
            orderProduct.createdAt,
            orderProduct.updatedAt,
          ),
      ),
      order.createdAt,
      order.updatedAt,
      undefined,
    )
  }
}
