import { QueryTypes } from 'sequelize'
import { CreateStockItemRepository } from '../../../../data/protocols/stock/create-stock-item-repository'
import { CreateStockMovementRepository } from '../../../../data/protocols/stock/create-stock-movement-repository'
import { GetStockItemsRepository } from '../../../../data/protocols/stock/get-stock-items-repository'
import { GetStockMovementsRepository } from '../../../../data/protocols/stock/get-stock-movements-repository'
import { ApplicationError } from '../../../../domain/errors/application-error'
import { SequelizeHelper } from '../helpers/sequelize-helper'

export class StockItemRepository implements CreateStockItemRepository, GetStockItemsRepository, CreateStockMovementRepository, GetStockMovementsRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async createStockItem({ name, unit }: CreateStockItemRepository.Request): Promise<CreateStockItemRepository.Response> {
    const [item] = await this.sequelize.query<CreateStockItemRepository.Response>(
      `INSERT INTO "StockItems" (name, unit, balance, "createdAt", "updatedAt")
       VALUES (:name, :unit, 0, NOW(), NOW())
       RETURNING id, name, unit, balance, "createdAt", "updatedAt"
      `,
      {
        replacements: { name, unit },
        type: QueryTypes.SELECT,
      },
    )
    return item
  }

  async getStockItems({ offset, limit, name }: GetStockItemsRepository.Request): Promise<GetStockItemsRepository.Response> {
    const filter = name ? 'WHERE LOWER(name) LIKE :name' : ''
    const replacements = { offset, limit, name: `%${name?.trim().toLowerCase() ?? ''}%` }
    const [count] = await this.sequelize.query<{ total: string }>(`SELECT COUNT(*) AS total FROM "StockItems" ${filter}`, {
      replacements,
      type: QueryTypes.SELECT,
    })
    const data = await this.sequelize.query<GetStockItemsRepository.Item>(
      `SELECT
          id,
          name,
          unit,
          balance,
          "createdAt",
          "updatedAt"
        FROM "StockItems" ${filter}
        ORDER BY "createdAt" DESC, id DESC
        LIMIT :limit
        OFFSET :offset`,
      {
        replacements,
        type: QueryTypes.SELECT,
      },
    )
    return { data, total: Number(count.total), offset, limit }
  }

  async createStockMovement(request: CreateStockMovementRepository.Request): Promise<CreateStockMovementRepository.Response> {
    const { stockItemId, adminId, type, quantity, reason } = request
    if (!['entry', 'adjustment', 'loss'].includes(type)) {
      throw new ApplicationError('VALIDATION_ERROR', 'Movimentação manual deve ser entrada, ajuste ou perda.')
    }
    const replacements = { stockItemId, adminId, type, quantity, reason }
    return this.sequelize.transaction(async (transaction) => {
      const [item] = await this.sequelize.query<CreateStockItemRepository.Response>(
        `SELECT id, name, unit, balance, "createdAt", "updatedAt" FROM "StockItems" WHERE id = :stockItemId FOR UPDATE`,
        {
          replacements,
          type: QueryTypes.SELECT,
          transaction,
        },
      )
      if (!item) {
        throw new ApplicationError('VALIDATION_ERROR', 'Item de estoque não encontrado.')
      }
      if (item.unit === 'unit' && !Number.isInteger(quantity)) {
        throw new ApplicationError('VALIDATION_ERROR', 'Itens controlados por unidade exigem quantidades inteiras.')
      }
      const [stockItem] = await this.sequelize.query<CreateStockItemRepository.Response>(
        `UPDATE "StockItems" SET balance = balance + CAST(:quantity AS NUMERIC), "updatedAt" = NOW()
         WHERE id = :stockItemId AND balance + CAST(:quantity AS NUMERIC) BETWEEN 0 AND 999999999999.999
         RETURNING id, name, unit, balance, "createdAt", "updatedAt"`,
        {
          replacements,
          type: QueryTypes.SELECT,
          transaction,
        },
      )
      if (!stockItem) {
        if (Number(item.balance) + quantity < 0) {
          throw new ApplicationError('INSUFFICIENT_STOCK', 'Estoque insuficiente para realizar a movimentação.', { parameters: { stockItemId } })
        }
        throw new ApplicationError('VALIDATION_ERROR', 'Saldo excede o limite permitido para o item de estoque.')
      }
      const [movement] = await this.sequelize.query<CreateStockMovementRepository.Movement>(
        `INSERT INTO "StockMovements" ("stockItemId", "adminId", type, quantity, reason, "createdAt")
         VALUES (:stockItemId, :adminId, :type, :quantity, :reason, NOW())
         RETURNING id, "stockItemId", "orderProductConsumptionId", "adminId", type, quantity, reason, "createdAt"`,
        {
          replacements,
          type: QueryTypes.SELECT,
          transaction,
        },
      )
      return { stockItem, movement }
    })
  }

  async getStockMovements({ stockItemId, adminId, offset, limit }: GetStockMovementsRepository.Request): Promise<GetStockMovementsRepository.Response> {
    const filters = []
    if (stockItemId) {
      filters.push('"stockItemId" = :stockItemId')
    }
    if (adminId) {
      filters.push('"adminId" = :adminId')
    }
    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : ''
    const replacements = {
      stockItemId: stockItemId ?? null,
      adminId: adminId ?? null,
      offset,
      limit,
    }
    const [count] = await this.sequelize.query<{ total: string }>(`SELECT COUNT(*) AS total FROM "StockMovements" ${where}`, {
      replacements,
      type: QueryTypes.SELECT,
    })
    const data = await this.sequelize.query<GetStockMovementsRepository.Movement>(
      `SELECT
        id,
        "stockItemId",
        "orderProductConsumptionId",
        "adminId",
        type,
        quantity,
        reason,
        "createdAt",
       (
         SELECT a.name
         FROM "Admins" a
         WHERE a.id = "StockMovements"."adminId"
       ) AS "adminName",
       (
         SELECT op."orderId"
         FROM "OrderProductConsumptions" c
          JOIN "OrderProducts" op ON op.id = c."orderProductId"
         WHERE c.id = "StockMovements"."orderProductConsumptionId"
        ) AS "orderId"
       FROM "StockMovements" ${where}
       ORDER BY "createdAt" DESC, id DESC
       LIMIT :limit OFFSET :offset`,
      {
        replacements,
        type: QueryTypes.SELECT,
      },
    )
    return { data, total: Number(count.total), offset, limit }
  }
}
