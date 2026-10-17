import { QueryTypes, Transaction } from 'sequelize'
import { CreateOrderRepository } from '../../../../data/protocols/order/create-order-repository'
import { DeleteOrderRepository } from '../../../../data/protocols/order/delete-order-repository'
import { FindContactPendingOrdersRepository } from '../../../../data/protocols/order/find-contact-pending-orders-repository'
import { GetOrderRepository } from '../../../../data/protocols/order/get-order-repository'
import { GetOrdersByContactIdRepository } from '../../../../data/protocols/order/get-orders-by-client-id-repository'
import { GetOrdersRepository } from '../../../../data/protocols/order/get-orders-repository'
import { OrderRecord } from '../../../../data/protocols/order/order-record'
import { UpdateOrderRepository } from '../../../../data/protocols/order/update-order-repository'
import { ApplicationError } from '../../../../domain/errors/application-error'
import { validateOrderTransition } from '../../../../domain/stock/order-transition'
import { orderReadQuery } from '../helpers/order-read-query'
import { OrderStockHelper } from '../helpers/order-stock-helper'
import { SequelizeHelper } from '../helpers/sequelize-helper'

export class OrderRepository
  implements
    CreateOrderRepository,
    DeleteOrderRepository,
    GetOrderRepository,
    GetOrdersByContactIdRepository,
    GetOrdersRepository,
    UpdateOrderRepository,
    FindContactPendingOrdersRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async createOrder(request: CreateOrderRepository.Request): Promise<CreateOrderRepository.Response> {
    if (request.status !== 'pending') throw new ApplicationError('VALIDATION_ERROR', 'Novos pedidos devem iniciar como pendentes.')
    return this.sequelize.transaction(async (transaction) => {
      const [order] = await this.sequelize.query<{ id: string }>(
        `INSERT INTO "Orders" (status, "userId", "adminId", "conversationId", "contactId", "tableId", "paymentType", "deliveryType", address, "deliveryFee", "createdAt", "updatedAt")
         VALUES ('pending', :userId, :adminId, :conversationId, :contactId, :tableId, :paymentType, :deliveryType, :address, :deliveryFee, NOW(), NOW()) RETURNING id`,
        {
          replacements: {
            userId: request.userId ?? null,
            adminId: request.adminId ?? null,
            conversationId: request.conversationId ?? null,
            contactId: request.contactId ?? null,
            paymentType: request.paymentType,
            deliveryType: request.deliveryType,
            address: request.address ?? null,
            deliveryFee: request.deliveryFee,
            tableId: request.tableId ?? null,
          },
          type: QueryTypes.SELECT,
          transaction,
        },
      )
      await new OrderStockHelper(this.sequelize).saveProducts(order.id, request.products, transaction)
      return order
    })
  }

  async updateOrder(request: UpdateOrderRepository.Request): Promise<UpdateOrderRepository.Response | null> {
    return this.sequelize.transaction(async (transaction) => {
      const [current] = await this.sequelize.query<Pick<OrderRecord, 'status' | 'returnToStock'>>(
        'SELECT status, "returnToStock" FROM "Orders" WHERE id = :orderId FOR UPDATE',
        {
          replacements: {
            orderId: request.orderId,
          },
          type: QueryTypes.SELECT,
          transaction,
        },
      )
      if (!current) {
        return null
      }
      validateOrderTransition(current, request)
      if (typeof request.adminId !== 'string' || !/^[1-9][0-9]*$/.test(request.adminId)) {
        throw new ApplicationError('AUTHENTICATION_REQUIRED', 'Identifique o operador da alteração do pedido.')
      }
      const setParts: string[] = []
      const replacements: Record<string, unknown> = { orderId: request.orderId }
      for (const field of ['status', 'contactId', 'tableId', 'paymentType', 'address', 'deliveryType', 'deliveryFee'] as const) {
        if (request[field] !== undefined) {
          setParts.push(`"${field}" = :${field}`)
          replacements[field] = request[field]
        }
      }
      if (current.status === 'accepted' && request.status === 'canceled') {
        setParts.push('"returnToStock" = :returnToStock')
        replacements.returnToStock = request.returnToStock
      }
      const stock = new OrderStockHelper(this.sequelize)
      if (request.products !== undefined) {
        await this.deleteProducts(request.orderId, transaction)
        await stock.saveProducts(request.orderId, request.products, transaction)
      }
      if (current.status === 'pending' && request.status === 'accepted') {
        await stock.acceptOrder(request.orderId, request.adminId, transaction)
      }
      if (current.status === 'accepted' && request.status === 'canceled' && request.returnToStock) {
        await stock.reverseOrder(request.orderId, request.adminId, transaction)
      }
      if (setParts.length || request.products !== undefined) {
        setParts.push('"updatedAt" = NOW()')
        await this.sequelize.query(`UPDATE "Orders" SET ${setParts.join(', ')} WHERE id = :orderId`, { replacements, transaction })
      }
      return request.orderId
    })
  }

  async deleteOrder(request: DeleteOrderRepository.Request): Promise<DeleteOrderRepository.Response> {
    return this.sequelize.transaction(async (transaction) => {
      const [current] = await this.sequelize.query<{ status: string }>('SELECT status FROM "Orders" WHERE id = :orderId FOR UPDATE', {
        replacements: { orderId: request.orderId },
        type: QueryTypes.SELECT,
        transaction,
      })
      if (!current) {
        return false
      }
      if (current.status !== 'pending') {
        throw new ApplicationError('INVALID_ORDER_TRANSITION', 'Somente pedidos pendentes podem ser excluídos.')
      }
      await this.deleteProducts(request.orderId, transaction)
      await this.sequelize.query('DELETE FROM "Orders" WHERE id = :orderId', { replacements: { orderId: request.orderId }, transaction })
      return true
    })
  }

  private async deleteProducts(orderId: string, transaction: Transaction): Promise<void> {
    await this.sequelize.query('DELETE FROM "OrderProductsIngredients" WHERE "orderProductId" IN (SELECT id FROM "OrderProducts" WHERE "orderId" = :orderId)', {
      replacements: { orderId },
      transaction,
    })
    // The consumption FK prevents deleting a line that already has effective movements.
    await this.sequelize.query('DELETE FROM "OrderProducts" WHERE "orderId" = :orderId', { replacements: { orderId }, transaction })
  }

  async getOrder(request: GetOrderRepository.Request): Promise<GetOrderRepository.Response> {
    const orders = await this.readOrders('WHERE o.id = :orderId', { orderId: request.orderId })
    return orders[0] ?? null
  }

  async getOrders({ limit, offset }: GetOrdersRepository.Request): Promise<GetOrdersRepository.Response> {
    const [{ total }] = await this.sequelize.query<{ total: number }>('SELECT COUNT(*)::int AS total FROM "Orders"', { type: QueryTypes.SELECT })
    const hasPagination = limit !== undefined
    const data = await this.readOrders(`ORDER BY o."createdAt" DESC, o.id DESC ${hasPagination ? 'LIMIT :limit OFFSET :offset' : ''}`, {
      limit,
      offset: offset ?? 0,
    })
    return { data, total, limit, offset }
  }

  async getOrdersByContactId(request: GetOrdersByContactIdRepository.Request): Promise<GetOrdersByContactIdRepository.Response> {
    return this.readOrders('WHERE o."contactId" = :contactId ORDER BY o.id DESC', { contactId: request.contactId })
  }

  async findContactPendingOrders(request: FindContactPendingOrdersRepository.Request): Promise<FindContactPendingOrdersRepository.Response> {
    return this.readOrders('WHERE o."contactId" = :contactId AND o.status = \'pending\' ORDER BY o.id DESC', { contactId: request.contactId })
  }

  private async readOrders(filter: string, replacements: Record<string, unknown>): Promise<OrderRecord[]> {
    const orders = await this.sequelize.query<OrderRecord>(orderReadQuery + filter, { replacements, type: QueryTypes.SELECT })
    return orders.map((order) => ({ ...order, deliveryFee: order.deliveryFee === null ? null : Number(order.deliveryFee) }))
  }
}
