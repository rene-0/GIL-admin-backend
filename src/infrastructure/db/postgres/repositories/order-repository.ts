import { DatabaseError, QueryTypes, Transaction } from 'sequelize'
import { CreateOrderRepository } from '../../../../data/protocols/order/create-order-repository'
import { DeleteOrderRepository } from '../../../../data/protocols/order/delete-order-repository'
import { FindContactPendingOrdersRepository } from '../../../../data/protocols/order/find-contact-pending-orders-repository'
import { GetOrderRepository } from '../../../../data/protocols/order/get-order-repository'
import { GetOrdersByContactIdRepository } from '../../../../data/protocols/order/get-orders-by-client-id-repository'
import { GetOrdersRepository } from '../../../../data/protocols/order/get-orders-repository'
import { UpdateOrderRepository } from '../../../../data/protocols/order/update-order-repository'
import { ApplicationError } from '../../../../domain/errors/application-error'
import { normalizeDecimalToNumber } from '../helpers/normalize-decimal'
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
  private async lockAvailableTable(id: string, transaction: Transaction) {
    // Recheck availability under lock so deactivation cannot race with assignment.
    const [table] = await this.sequelize.query<{ active: boolean }>('SELECT active FROM "EstablishmentTables" WHERE id = :id FOR SHARE', {
      replacements: { id },
      type: QueryTypes.SELECT,
      transaction,
    })
    if (!table) {
      throw new ApplicationError('TABLE_NOT_FOUND', 'Mesa não encontrada.')
    }
    if (!table.active) {
      throw new ApplicationError('TABLE_UNAVAILABLE', 'Mesa inativa.')
    }
  }

  async updateOrder(request: UpdateOrderRepository.Request): Promise<UpdateOrderRepository.Response | null> {
    const transaction = await this.sequelize.transaction()
    try {
      const [current] = await this.sequelize.query<{ tableId: string | null }>('SELECT "tableId" FROM "Orders" WHERE id = :id FOR UPDATE', {
        replacements: { id: request.orderId },
        type: QueryTypes.SELECT,
        transaction,
      })
      if (!current) {
        await transaction.rollback()
        return null
      }
      if (request.tableId && request.tableId !== current.tableId) {
        await this.lockAvailableTable(request.tableId, transaction)
      }
      const replacements: Record<string, unknown> = { orderId: request.orderId }
      const setParts: string[] = ['"updatedAt" = NOW()']
      if (request.tableId !== undefined) {
        setParts.push('"tableId" = :tableId')
        replacements.tableId = request.tableId
      }

      if (request.status !== undefined) {
        setParts.push('status = :status')
        replacements.status = request.status
      }

      if (request.contactId !== undefined) {
        setParts.push('"contactId" = :contactId')
        replacements.contactId = request.contactId
      }

      if (request.paymentType !== undefined) {
        setParts.push('"paymentType" = :paymentType')
        replacements.paymentType = request.paymentType
      }

      if (request.address !== undefined) {
        setParts.push('"address" = :address')
        replacements.address = request.address
      }

      if (request.deliveryType !== undefined) {
        setParts.push('"deliveryType" = :deliveryType')
        replacements.deliveryType = request.deliveryType
      }

      if (request.deliveryFee !== undefined) {
        setParts.push('"deliveryFee" = :deliveryFee')
        replacements.deliveryFee = request.deliveryFee
      }

      const [order] = await this.sequelize.query<{ id: string }>(
        `UPDATE "Orders"
           SET ${setParts.join(', ')}
           WHERE id = :orderId
           RETURNING id`,
        { replacements, type: QueryTypes.SELECT, transaction },
      )
      const orderId = order.id

      if (request.products) {
        const existingOrderProducts = await this.sequelize.query<{
          id: string
          productId: string
        }>(`SELECT id, "productId" FROM "OrderProducts" WHERE "orderId" = :orderId ORDER BY "createdAt" ASC, id ASC`, {
          replacements: { ...replacements, orderId },
          type: QueryTypes.SELECT,
          transaction,
        })

        const incomingProducts = request.products
        const incomingProductIds = incomingProducts.map((item) => item.id)
        const hasSameProductSequence =
          existingOrderProducts.length === incomingProductIds.length &&
          existingOrderProducts.every((existingOrderProduct, index) => existingOrderProduct.productId === incomingProductIds[index])

        if (!hasSameProductSequence) {
          await this.sequelize.query(
            `DELETE FROM "OrderProductsIngredients"
             WHERE "orderProductId" IN (
               SELECT id FROM "OrderProducts" WHERE "orderId" = :orderId
             )`,
            {
              replacements: { orderId },
              type: QueryTypes.DELETE,
              transaction,
            },
          )

          await this.sequelize.query(`DELETE FROM "OrderProducts" WHERE "orderId" = :orderId`, {
            replacements: { orderId },
            type: QueryTypes.DELETE,
            transaction,
          })

          for (const item of incomingProducts) {
            const [orderProduct] = await this.sequelize.query<{ id: string }>(
              `
                INSERT INTO "OrderProducts" ("orderId", "productId", quantity, "paidPrice", "createdAt", "updatedAt")
                VALUES (:orderId, :productId, :quantity, (SELECT price FROM "Products" WHERE id = :productId), NOW(), NOW())
                RETURNING id
              `,
              {
                replacements: {
                  orderId,
                  productId: item.id,
                  quantity: item.quantity,
                },
                type: QueryTypes.SELECT,
                transaction,
              },
            )

            for (const ingredientId of item.ingredients) {
              await this.sequelize.query(
                `
                  INSERT INTO "OrderProductsIngredients" ("orderProductId", "ingredientId", "createdAt", "updatedAt")
                  VALUES (:orderProductId, :ingredientId, NOW(), NOW())
                `,
                {
                  replacements: {
                    orderProductId: orderProduct.id,
                    ingredientId,
                  },
                  type: QueryTypes.INSERT,
                  transaction,
                },
              )
            }
          }
        } else {
          for (let index = 0; index < existingOrderProducts.length; index++) {
            const existingOrderProduct = existingOrderProducts[index]
            const incomingProduct = incomingProducts[index]

            await this.sequelize.query(`UPDATE "OrderProducts" SET quantity = :quantity, "updatedAt" = NOW() WHERE id = :orderProductId`, {
              replacements: {
                orderProductId: existingOrderProduct.id,
                quantity: incomingProduct.quantity,
              },
              type: QueryTypes.UPDATE,
              transaction,
            })

            await this.sequelize.query(`DELETE FROM "OrderProductsIngredients" WHERE "orderProductId" = :orderProductId`, {
              replacements: { orderProductId: existingOrderProduct.id },
              type: QueryTypes.DELETE,
              transaction,
            })

            for (const ingredientId of incomingProduct.ingredients) {
              await this.sequelize.query(
                `
                  INSERT INTO "OrderProductsIngredients" ("orderProductId", "ingredientId", "createdAt", "updatedAt")
                  VALUES (:orderProductId, :ingredientId, NOW(), NOW())
                `,
                {
                  replacements: {
                    orderProductId: existingOrderProduct.id,
                    ingredientId,
                  },
                  type: QueryTypes.INSERT,
                  transaction,
                },
              )
            }
          }
        }
      }

      await transaction.commit()
      return orderId
    } catch (error) {
      await transaction.rollback()
      if (error instanceof DatabaseError && (error.parent as { constraint?: string }).constraint === 'orders_table_dine_in_only') {
        throw new ApplicationError('INVALID_ORDER_TABLE', 'Mesa exige consumo no local.')
      }
      throw error
    }
  }

  async getOrders(request: GetOrdersRepository.Request): Promise<GetOrdersRepository.Response> {
    const { offset, limit } = request

    const [{ total }] = await this.sequelize.query<{ total: number }>(`SELECT COUNT(*)::int as total FROM "Orders"`, {
      type: QueryTypes.SELECT,
    })

    const hasPagination = typeof limit === 'number' && limit > 0
    const paginationSql = hasPagination ? 'LIMIT :limit OFFSET :offset' : ''

    const orders = await this.sequelize.query<GetOrdersRepository.QueryResponse>(
      `SELECT
          o.id as "order.id",
          o.status as "order.status",
          o."createdAt" as "order.createdAt",
          o."updatedAt" as "order.updatedAt",
          o."paymentType" as "order.paymentType",
          o."deliveryType" as "order.deliveryType",
          o."tableId" as "order.tableId",
          t.id as "table.id",
          t.name as "table.name",
          t.active as "table.active",
          t."createdAt" as "table.createdAt",
          t."updatedAt" as "table.updatedAt",
          o."address" as "order.address",
          o."deliveryFee" as "order.deliveryFee",
          op.id as "orderProduct.id",
          op.quantity as "orderProduct.quantity",
          op."paidPrice" as "orderProduct.paidPrice",
          i.id as "orderProduct.ingredient.id",
          i.name as "orderProduct.ingredient.name",
          i."createdAt" as "orderProduct.ingredient.createdAt",
          i."updatedAt" as "orderProduct.ingredient.updatedAt",
          op."createdAt" as "orderProduct.createdAt",
          op."updatedAt" as "orderProduct.updatedAt",
          p.id as "product.id",
          p.name as "product.name",
          p.price as "product.price",
          p.active as "product.active",
          p."createdAt" as "product.createdAt",
          p."updatedAt" as "product.updatedAt",
          u.id as "user.id",
          u.name as "user.name",
          u.email as "user.email",
          u."phoneNumber" as "user.phoneNumber",
          u."createdAt" as "user.createdAt",
          u."updatedAt" as "user.updatedAt",
          a.id as "admin.id",
          a.name as "admin.name",
          a.email as "admin.email",
          a."createdAt" as "admin.createdAt",
          a."updatedAt" as "admin.updatedAt",
          c."id" as "contact.id",
          c."name" as "contact.name",
          c."phoneNumber" as "contact.phoneNumber",
          c."lastMessageAt" as "contact.lastMessageAt",
          c."createdAt" as "contact.createdAt",
          c."updatedAt" as "contact.updatedAt"
        FROM (
          SELECT id, status, address, "tableId", "deliveryType", "paymentType", "deliveryFee", "userId", "adminId", "contactId", "createdAt", "updatedAt"
          FROM "Orders"
          ORDER BY "createdAt" DESC, id DESC
          ${paginationSql}
        ) o
        LEFT JOIN "EstablishmentTables" t ON t.id = o."tableId"
        INNER JOIN "OrderProducts" op ON o.id = op."orderId"
        INNER JOIN "Products" p ON p.id = op."productId"
        LEFT JOIN "Users" u ON u.id = o."userId"
        LEFT JOIN "Admins" a ON a.id = o."adminId"
        LEFT JOIN "Contacts" c ON c.id = o."contactId"
        LEFT JOIN "OrderProductsIngredients" opi ON op.id = opi."orderProductId"
        LEFT JOIN "Ingredients" i ON i.id = opi."ingredientId"
        ORDER BY o."createdAt" DESC, o.id DESC`,
      {
        replacements: {
          offset: offset ?? 0,
          limit,
        },
        type: QueryTypes.SELECT,
        nest: true,
      },
    )

    if (!orders || !Array.isArray(orders) || orders.length === 0) {
      return {
        data: [],
        total,
        offset: offset ?? 0,
        limit,
      }
    }

    // Group by order.id
    const orderMap = new Map<
      string,
      Omit<GetOrdersRepository.Order, 'orderProducts'> & {
        orderProducts: Map<string, GetOrdersRepository.OrderProduct>
      }
    >()
    for (const row of orders) {
      const orderId = row.order.id
      if (!orderMap.has(orderId)) {
        const orderProductsMap = new Map<string, GetOrdersRepository.OrderProduct>()
        orderMap.set(orderId, {
          id: row.order.id,
          status: row.order.status,
          ...(row.user?.id ? { user: row.user } : {}),
          ...(row.admin?.id ? { admin: row.admin } : {}),
          ...(row.contact?.id ? { contact: row.contact } : {}),
          orderProducts: orderProductsMap,
          createdAt: row.order.createdAt,
          updatedAt: row.order.updatedAt,
          paymentType: row.order.paymentType,
          deliveryType: row.order.deliveryType,
          tableId: row.order.tableId,
          table: row.table?.id ? row.table : null,
          address: row.order.address,
          deliveryFee: normalizeDecimalToNumber(row.order.deliveryFee),
        })
      }
      const order = orderMap.get(orderId)!
      const orderProductId = row.orderProduct.id
      if (!order.orderProducts.has(orderProductId)) {
        order.orderProducts.set(orderProductId, {
          id: row.orderProduct.id,
          product: { ...row.product, ingredients: [] },
          quantity: row.orderProduct.quantity,
          paidPrice: row.orderProduct.paidPrice,
          createdAt: row.orderProduct.createdAt,
          updatedAt: row.orderProduct.updatedAt,
        })
      }
      const orderProduct = order.orderProducts.get(orderProductId)!
      orderProduct.product.ingredients.push({
        id: row.orderProduct.ingredient.id,
        name: row.orderProduct.ingredient.name,
        createdAt: row.orderProduct.ingredient.createdAt,
        updatedAt: row.orderProduct.ingredient.updatedAt,
      })
    }

    return {
      data: Array.from(orderMap.values()).map((order) => ({
        ...order,
        orderProducts: Array.from(order.orderProducts.values()),
      })),
      total,
      offset: offset ?? 0,
      limit,
    }
  }

  async getOrder(request: GetOrderRepository.Request): Promise<GetOrderRepository.Response> {
    const orders = await this.sequelize.query<GetOrderRepository.QueryResponse>(
      `SELECT
          o.id as "order.id",
          o.status as "order.status",
          o."createdAt" as "order.createdAt",
          o."updatedAt" as "order.updatedAt",
          o."paymentType" as "order.paymentType",
          o."deliveryType" as "order.deliveryType",
          o."tableId" as "order.tableId",
          t.id as "table.id",
          t.name as "table.name",
          t.active as "table.active",
          t."createdAt" as "table.createdAt",
          t."updatedAt" as "table.updatedAt",
          o."address" as "order.address",
          o."deliveryFee" as "order.deliveryFee",
          op.id as "orderProduct.id",
          op.quantity as "orderProduct.quantity",
          op."paidPrice" as "orderProduct.paidPrice",
          i.id as "orderProduct.ingredient.id",
          i.name as "orderProduct.ingredient.name",
          i."createdAt" as "orderProduct.ingredient.createdAt",
          i."updatedAt" as "orderProduct.ingredient.updatedAt",
          op."createdAt" as "orderProduct.createdAt",
          op."updatedAt" as "orderProduct.updatedAt",
          p.id as "product.id",
          p.name as "product.name",
          p.price as "product.price",
          p.active as "product.active",
          p."createdAt" as "product.createdAt",
          p."updatedAt" as "product.updatedAt",
          u.id as "user.id",
          u.name as "user.name",
          u.email as "user.email",
          u."phoneNumber" as "user.phoneNumber",
          u."createdAt" as "user.createdAt",
          u."updatedAt" as "user.updatedAt",
          a.id as "admin.id",
          a.name as "admin.name",
          a.email as "admin.email",
          a."createdAt" as "admin.createdAt",
          a."updatedAt" as "admin.updatedAt",
          c."id" as "contact.id",
          c."name" as "contact.name",
          c."phoneNumber" as "contact.phoneNumber",
          c."lastMessageAt" as "contact.lastMessageAt",
          c."createdAt" as "contact.createdAt",
          c."updatedAt" as "contact.updatedAt"
        FROM "Orders" o
        LEFT JOIN "EstablishmentTables" t ON t.id = o."tableId"
        INNER JOIN "OrderProducts" op ON o.id = op."orderId"
        INNER JOIN "Products" p ON p.id = op."productId"
        LEFT JOIN "Users" u ON u.id = o."userId"
        LEFT JOIN "Admins" a ON a.id = o."adminId"
        LEFT JOIN "Contacts" c ON c.id = o."contactId"
        INNER JOIN "OrderProductsIngredients" opi ON op.id = opi."orderProductId"
        INNER JOIN "Ingredients" i ON i.id = opi."ingredientId"
        WHERE o.id = :orderId`,
      {
        replacements: { orderId: request.orderId },
        type: QueryTypes.SELECT,
        nest: true,
      },
    )

    if (!orders) {
      return null
    }

    if (!Array.isArray(orders)) {
      return null
    }

    const order = orders[0]

    const orderProductsMap = new Map<string, GetOrderRepository.OrderProduct>()

    const orderResponse: GetOrderRepository.Response = {
      id: order.order.id,
      status: order.order.status,
      ...(order.user?.id ? { user: order.user } : {}),
      ...(order.admin?.id ? { admin: order.admin } : {}),
      ...(order.contact?.id ? { contact: order.contact } : {}),
      orderProducts: [],
      createdAt: order.order.createdAt,
      updatedAt: order.order.updatedAt,
      paymentType: order.order.paymentType,
      deliveryType: order.order.deliveryType,
      tableId: order.order.tableId,
      table: order.table?.id ? order.table : null,
      deliveryFee: order.order.deliveryFee,
      address: order.order.address,
    }

    for (const order of orders) {
      const orderProductId = order.orderProduct.id
      if (!orderProductsMap.has(orderProductId)) {
        orderProductsMap.set(orderProductId, {
          id: order.orderProduct.id,
          product: { ...order.product, ingredients: [] },
          quantity: order.orderProduct.quantity,
          paidPrice: order.orderProduct.paidPrice,
          createdAt: order.orderProduct.createdAt,
          updatedAt: order.orderProduct.updatedAt,
        })
      }
      orderProductsMap.get(orderProductId)!.product.ingredients.push({
        id: order.orderProduct.ingredient.id,
        name: order.orderProduct.ingredient.name,
        createdAt: order.orderProduct.ingredient.createdAt,
        updatedAt: order.orderProduct.ingredient.updatedAt,
      })
    }

    orderResponse.orderProducts = Array.from(orderProductsMap.values())
    return orderResponse
  }

  async createOrder(request: CreateOrderRepository.Request): Promise<CreateOrderRepository.Response> {
    const transaction = await this.sequelize.transaction()
    try {
      if (request.tableId) await this.lockAvailableTable(request.tableId, transaction)
      // Insert order
      const [order] = await this.sequelize.query<{ id: string }>(
        `INSERT INTO "Orders" (status, "userId", "adminId", "conversationId", "contactId", "paymentType", "deliveryType", "address", "deliveryFee", "tableId", "createdAt", "updatedAt")
         VALUES (:status, :userId, :adminId, :conversationId, :contactId, :paymentType, :deliveryType, :address, :deliveryFee, :tableId, NOW(), NOW())
         RETURNING id`,
        {
          replacements: {
            ...(request?.userId ? { userId: request?.userId } : { userId: null }),
            ...(request?.adminId ? { adminId: request?.adminId } : { adminId: null }),
            ...(request?.conversationId ? { conversationId: request?.conversationId } : { conversationId: null }),
            ...(request?.contactId ? { contactId: request?.contactId } : { contactId: null }),
            status: request.status,
            paymentType: request.paymentType,
            address: request.address,
            deliveryType: request.deliveryType,
            deliveryFee: request.deliveryFee,
            tableId: request.tableId ?? null,
          },
          type: QueryTypes.SELECT,
          transaction,
        },
      )

      // Insert order items
      for (const item of request.products) {
        const [orderProduct] = await this.sequelize.query<{ id: string }>(
          `INSERT INTO "OrderProducts" ("orderId", "productId", quantity, "paidPrice", "createdAt", "updatedAt")
           VALUES (:orderId, :productId, :quantity, (SELECT price FROM "Products" WHERE id = :productId), NOW(), NOW())
           RETURNING id`,
          {
            replacements: {
              orderId: order.id,
              productId: item.id,
              quantity: item.quantity,
            },
            type: QueryTypes.SELECT,
            transaction,
          },
        )
        for (const ingredientId of item.ingredients) {
          await this.sequelize.query(
            `INSERT INTO "OrderProductsIngredients"
              ("orderProductId", "ingredientId", "createdAt", "updatedAt")
              VALUES (:orderProductId, :ingredientId, NOW(), NOW())`,
            {
              replacements: {
                orderProductId: orderProduct.id,
                ingredientId,
              },
              type: QueryTypes.INSERT,
              transaction,
            },
          )
        }
      }

      await transaction.commit()

      console.log('created order', order.id)

      return {
        id: order.id,
      }
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async deleteOrder(request: DeleteOrderRepository.Request): Promise<DeleteOrderRepository.Response> {
    const transaction = await this.sequelize.transaction()
    try {
      await this.sequelize.query(
        `DELETE FROM "OrderProductsIngredients"
         WHERE "orderProductId" IN (
           SELECT id FROM "OrderProducts" WHERE "orderId" = :orderId
         )`,
        {
          replacements: { orderId: request.orderId },
          type: QueryTypes.DELETE,
          transaction,
        },
      )

      await this.sequelize.query(`DELETE FROM "OrderProducts" WHERE "orderId" = :orderId`, {
        replacements: { orderId: request.orderId },
        type: QueryTypes.DELETE,
        transaction,
      })

      const result = await this.sequelize.query<{ id: string }>(`DELETE FROM "Orders" WHERE id = :orderId RETURNING id`, {
        replacements: { orderId: request.orderId },
        type: QueryTypes.SELECT,
        transaction,
      })

      await transaction.commit()
      return result && result.length > 0
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async getOrdersByContactId(request: GetOrdersByContactIdRepository.Request): Promise<GetOrdersByContactIdRepository.Response> {
    const orders = await this.sequelize.query<GetOrdersByContactIdRepository.QueryResponse>(
      `SELECT
          o.id as "order.id",
          o.status as "order.status",
          o."createdAt" as "order.createdAt",
          o."updatedAt" as "order.updatedAt",
          o."deliveryType" as "order.deliveryType",
          o."tableId" as "order.tableId",
          t.name as "order.tableName",
          o."paymentType" as "order.paymentType",
          o."deliveryFee" as "order.deliveryFee",
          o."address" as "order.address",
          op.id as "orderProduct.id",
          op.quantity as "orderProduct.quantity",
          op."paidPrice" as "orderProduct.paidPrice",
          i.id as "orderProduct.ingredient.id",
          i.name as "orderProduct.ingredient.name",
          i."createdAt" as "orderProduct.ingredient.createdAt",
          i."updatedAt" as "orderProduct.ingredient.updatedAt",
          op."createdAt" as "orderProduct.createdAt",
          op."updatedAt" as "orderProduct.updatedAt",
          p.id as "product.id",
          p.name as "product.name",
          p.price as "product.price",
          p.active as "product.active",
          p."createdAt" as "product.createdAt",
          p."updatedAt" as "product.updatedAt",
          u.id as "user.id",
          u.name as "user.name",
          u.email as "user.email",
          u."phoneNumber" as "user.phoneNumber",
          u."createdAt" as "user.createdAt",
          u."updatedAt" as "user.updatedAt",
          a.id as "admin.id",
          a.name as "admin.name",
          a.email as "admin.email",
          a."createdAt" as "admin.createdAt",
          a."updatedAt" as "admin.updatedAt"
        FROM "Orders" o
        LEFT JOIN "EstablishmentTables" t ON t.id = o."tableId"
        INNER JOIN "OrderProducts" op ON o.id = op."orderId"
        INNER JOIN "Products" p ON p.id = op."productId"
        LEFT JOIN "Users" u ON u.id = o."userId"
        LEFT JOIN "Admins" a ON a.id = o."adminId"
        LEFT JOIN "OrderProductsIngredients" opi ON op.id = opi."orderProductId"
        LEFT JOIN "Ingredients" i ON i.id = opi."ingredientId"
        WHERE o."contactId" = :contactId`,
      {
        replacements: { contactId: request.contactId },
        type: QueryTypes.SELECT,
        nest: true,
      },
    )

    if (!orders || !Array.isArray(orders) || orders.length === 0) {
      return []
    }

    // Group by order.id
    const orderMap = new Map<
      string,
      Omit<GetOrdersByContactIdRepository.Response[number], 'orderProducts'> & {
        orderProducts: Map<string, GetOrdersByContactIdRepository.Response[number]['orderProducts'][number]>
      }
    >()
    for (const row of orders) {
      const orderId = row.order.id
      if (!orderMap.has(orderId)) {
        const orderProductsMap = new Map<string, GetOrdersByContactIdRepository.Response[number]['orderProducts'][number]>()
        orderMap.set(orderId, {
          id: row.order.id,
          status: row.order.status,
          ...(row.user?.id ? { user: row.user } : {}),
          ...(row.admin?.id ? { admin: row.admin } : {}),
          orderProducts: orderProductsMap,
          address: row.order.address,
          deliveryType: row.order.deliveryType,
          tableId: row.order.tableId,
          tableName: row.order.tableName,
          deliveryFee: row.order.deliveryFee,
          paymentType: row.order.paymentType,
          createdAt: row.order.createdAt,
          updatedAt: row.order.updatedAt,
        })
      }
      const order = orderMap.get(orderId)!
      const orderProductId = row.orderProduct.id
      if (!order.orderProducts.has(orderProductId)) {
        order.orderProducts.set(orderProductId, {
          id: row.orderProduct.id,
          product: { ...row.product, ingredients: [] },
          quantity: row.orderProduct.quantity,
          paidPrice: row.orderProduct.paidPrice,
          createdAt: row.orderProduct.createdAt,
          updatedAt: row.orderProduct.updatedAt,
        })
      }
      order.orderProducts.get(orderProductId)!.product.ingredients.push({
        id: row.orderProduct.ingredient.id,
        name: row.orderProduct.ingredient.name,
        createdAt: row.orderProduct.ingredient.createdAt,
        updatedAt: row.orderProduct.ingredient.updatedAt,
      })
    }

    const ret = Array.from(orderMap.values()).map((order) => ({
      ...order,
      orderProducts: Array.from(order.orderProducts.values()),
    }))
    return ret
  }

  // To do: implement a better way to get filtered orders than coping the same query with minor changes
  async findContactPendingOrders(request: FindContactPendingOrdersRepository.Request): Promise<FindContactPendingOrdersRepository.Response> {
    const orders = await this.sequelize.query<FindContactPendingOrdersRepository.QueryResponse>(
      `SELECT
          o.id as "order.id",
          o.status as "order.status",
          o."deliveryType" as "order.deliveryType",
          o."tableId" as "order.tableId",
          t.name as "order.tableName",
          o."paymentType" as "order.paymentType",
          o."address" as "order.address",
          o."createdAt" as "order.createdAt",
          o."updatedAt" as "order.updatedAt",
          op.id as "orderProduct.id",
          op.quantity as "orderProduct.quantity",
          op."paidPrice" as "orderProduct.paidPrice",
          i.id as "orderProduct.ingredient.id",
          i.name as "orderProduct.ingredient.name",
          i."createdAt" as "orderProduct.ingredient.createdAt",
          i."updatedAt" as "orderProduct.ingredient.updatedAt",
          op."createdAt" as "orderProduct.createdAt",
          op."updatedAt" as "orderProduct.updatedAt",
          p.id as "product.id",
          p.name as "product.name",
          p.price as "product.price",
          p.active as "product.active",
          p."createdAt" as "product.createdAt",
          p."updatedAt" as "product.updatedAt",
          u.id as "user.id",
          u.name as "user.name",
          u.email as "user.email",
          u."phoneNumber" as "user.phoneNumber",
          u."createdAt" as "user.createdAt",
          u."updatedAt" as "user.updatedAt",
          a.id as "admin.id",
          a.name as "admin.name",
          a.email as "admin.email",
          a."createdAt" as "admin.createdAt",
          a."updatedAt" as "admin.updatedAt"
        FROM "Orders" o
        LEFT JOIN "EstablishmentTables" t ON t.id = o."tableId"
        INNER JOIN "OrderProducts" op ON o.id = op."orderId"
        INNER JOIN "Products" p ON p.id = op."productId"
        LEFT JOIN "Users" u ON u.id = o."userId"
        LEFT JOIN "Admins" a ON a.id = o."adminId"
        LEFT JOIN "OrderProductsIngredients" opi ON op.id = opi."orderProductId"
        LEFT JOIN "Ingredients" i ON i.id = opi."ingredientId"
        WHERE o."contactId" = :contactId
        AND o.status = 'pending'`,
      {
        replacements: { contactId: request.contactId },
        type: QueryTypes.SELECT,
        nest: true,
      },
    )

    if (!orders || !Array.isArray(orders) || orders.length === 0) {
      return []
    }

    // Group by order.id
    const orderMap = new Map<
      string,
      Omit<FindContactPendingOrdersRepository.Response[number], 'orderProducts'> & {
        orderProducts: Map<string, FindContactPendingOrdersRepository.Response[number]['orderProducts'][number]>
      }
    >()
    for (const row of orders) {
      const orderId = row.order.id
      if (!orderMap.has(orderId)) {
        const orderProductsMap = new Map<string, FindContactPendingOrdersRepository.Response[number]['orderProducts'][number]>()
        orderMap.set(orderId, {
          id: row.order.id,
          status: row.order.status,
          ...(row.user?.id ? { user: row.user } : {}),
          ...(row.admin?.id ? { admin: row.admin } : {}),
          orderProducts: orderProductsMap,
          createdAt: row.order.createdAt,
          updatedAt: row.order.updatedAt,
          deliveryType: row.order.deliveryType,
          tableId: row.order.tableId,
          tableName: row.order.tableName,
          paymentType: row.order.paymentType,
          address: row.order.address,
          deliveryFee: row.order.deliveryFee,
        })
      }
      const order = orderMap.get(orderId)!
      const orderProductId = row.orderProduct.id
      if (!order.orderProducts.has(orderProductId)) {
        order.orderProducts.set(orderProductId, {
          id: row.orderProduct.id,
          product: { ...row.product, ingredients: [] },
          quantity: row.orderProduct.quantity,
          paidPrice: row.orderProduct.paidPrice,
          createdAt: row.orderProduct.createdAt,
          updatedAt: row.orderProduct.updatedAt,
        })
      }
      order.orderProducts.get(orderProductId)!.product.ingredients.push({
        id: row.orderProduct.ingredient.id,
        name: row.orderProduct.ingredient.name,
        createdAt: row.orderProduct.ingredient.createdAt,
        updatedAt: row.orderProduct.ingredient.updatedAt,
      })
    }

    return Array.from(orderMap.values()).map((order) => ({
      ...order,
      orderProducts: Array.from(order.orderProducts.values()),
    }))
  }
}
