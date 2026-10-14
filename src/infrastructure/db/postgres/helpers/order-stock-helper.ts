import { QueryTypes, Sequelize, Transaction } from 'sequelize'
import { ApplicationError } from '../../../../domain/errors/application-error'
import { calculateConsumption, StockProduct } from '../../../../domain/stock/order-consumption'
import { OrderProductInput } from '../../../../domain/use-cases/order/order-product-input'

// Shares the order repository transaction, so snapshots and movements cannot commit alone.
export class OrderStockHelper {
  constructor(private readonly sequelize: Sequelize) {}

  async saveProducts(orderId: string, products: OrderProductInput[], transaction: Transaction): Promise<void> {
    if (!Array.isArray(products) || products.length === 0 || products.length > 100) {
      throw new ApplicationError('VALIDATION_ERROR', 'Informe entre 1 e 100 linhas de produtos no pedido.')
    }
    for (const item of products) {
      if (!item || typeof item.id !== 'string' || !/^[1-9][0-9]*$/.test(item.id) || BigInt(item.id) > 9223372036854775807n) {
        throw new ApplicationError('VALIDATION_ERROR', 'Produto inválido no pedido.')
      }
      if (Object.keys(item).some((key) => !['id', 'quantity', 'modifications'].includes(key))) {
        throw new ApplicationError('VALIDATION_ERROR', 'Informe personalizações pelo campo modifications; preços são calculados pelo servidor.')
      }
    }
    // Hold product locks for all lines before reading recipes; product edits take FOR UPDATE.
    const ids = [...new Set(products.map((item) => item.id))]
    const rows = await this.sequelize.query<StockProduct & { id: string; active: boolean }>(
      `SELECT id, price, active, type, "stockItemId" FROM "Products" WHERE id IN (:ids) ORDER BY id FOR SHARE`,
      { replacements: { ids }, type: QueryTypes.SELECT, transaction },
    )
    if (rows.length !== ids.length || rows.some((product) => !product.active)) {
      throw new ApplicationError('VALIDATION_ERROR', 'Um produto não existe ou não está disponível para venda.')
    }
    const recipes = await this.sequelize.query<StockProduct['recipe'][number] & { productId: string }>(
      `SELECT "productId", "ingredientId", "stockItemId", quantity, "canAdd", "canRemove", "additionalQuantity", "additionalPrice", "removalDiscount"
       FROM "ProductIngredients" WHERE "productId" IN (:ids) ORDER BY id`,
      { replacements: { ids }, type: QueryTypes.SELECT, transaction },
    )
    const byId = new Map(rows.map((row) => [row.id, { ...row, recipe: recipes.filter((ingredient) => ingredient.productId === row.id) }]))
    for (const item of products) {
      await this.saveProduct(orderId, item, byId.get(item.id)!, transaction)
    }
  }

  private async saveProduct(orderId: string, item: OrderProductInput, product: StockProduct, transaction: Transaction): Promise<void> {
    const snapshot = calculateConsumption(product, item.quantity, item.modifications ?? [])
    const [saved] = await this.sequelize.query<{ id: string }>(
      `INSERT INTO "OrderProducts" ("orderId", "productId", quantity, "pricePaid", "createdAt", "updatedAt")
       VALUES (:orderId, :productId, :quantity, :pricePaid, NOW(), NOW()) RETURNING id`,
      {
        replacements: { orderId, productId: item.id, quantity: item.quantity, pricePaid: snapshot.unitPrice },
        type: QueryTypes.SELECT,
        transaction,
      },
    )
    for (const modification of snapshot.modifications) {
      await this.sequelize.query(
        `INSERT INTO "OrderProductModifications" ("orderProductId", "ingredientId", "stockItemId", type, quantity, "quantityDelta", "priceDelta")
         VALUES (:orderProductId, :ingredientId, :stockItemId, :type, :quantity, :quantityDelta, :priceDelta)`,
        { replacements: { orderProductId: saved.id, ...modification }, transaction },
      )
    }
    for (const consumption of snapshot.consumptions) {
      await this.sequelize.query(
        `INSERT INTO "OrderProductConsumptions" ("orderProductId", "stockItemId", quantity) VALUES (:orderProductId, :stockItemId, :quantity)`,
        { replacements: { orderProductId: saved.id, ...consumption }, transaction },
      )
    }
    const removed = new Set(snapshot.modifications.filter((row) => row.type === 'remove').map((row) => row.ingredientId))
    const added = new Set(snapshot.modifications.filter((row) => row.type === 'add').map((row) => row.ingredientId))
    for (const ingredient of product.recipe.filter((row) => !removed.has(row.ingredientId) && (Number(row.quantity) > 0 || added.has(row.ingredientId)))) {
      await this.sequelize.query(`INSERT INTO "OrderProductsIngredients" ("orderProductId", "ingredientId") VALUES (:orderProductId, :ingredientId)`, {
        replacements: { orderProductId: saved.id, ingredientId: ingredient.ingredientId },
        transaction,
      })
    }
  }

  // Caller holds the order row lock across both status change and all inventory changes.
  async acceptOrder(orderId: string, adminId: string, transaction: Transaction): Promise<void> {
    const consumptions = await this.sequelize.query<{ id: string; stockItemId: string; quantity: string }>(
      `SELECT c.id, c."stockItemId", c.quantity FROM "OrderProductConsumptions" c
       JOIN "OrderProducts" op ON op.id = c."orderProductId" WHERE op."orderId" = :orderId ORDER BY c."stockItemId", c.id`,
      { replacements: { orderId }, type: QueryTypes.SELECT, transaction },
    )
    for (const consumption of consumptions) {
      const replacements = { ...consumption, adminId }
      const inserted = await this.sequelize.query<{ id: string }>(
        `INSERT INTO "StockMovements" ("stockItemId", "orderProductConsumptionId", "adminId", type, quantity, reason)
         VALUES (:stockItemId, :id, :adminId, 'sale', -CAST(:quantity AS NUMERIC), 'Pedido aceito')
         ON CONFLICT ("orderProductConsumptionId", type) DO NOTHING RETURNING id`,
        {
          replacements,
          type: QueryTypes.SELECT,
          transaction,
        },
      )
      if (!inserted.length) {
        continue
      }
      const changed = await this.sequelize.query<{ id: string }>(
        `UPDATE "StockItems" SET balance = balance - CAST(:quantity AS NUMERIC), "updatedAt" = NOW()
         WHERE id = :stockItemId AND balance >= CAST(:quantity AS NUMERIC) RETURNING id`,
        {
          replacements,
          type: QueryTypes.SELECT,
          transaction,
        },
      )
      if (!changed.length) {
        throw new ApplicationError('INSUFFICIENT_STOCK', 'Estoque insuficiente para aceitar o pedido.', {
          parameters: {
            stockItemId: consumption.stockItemId,
          },
        })
      }
    }
  }

  async reverseOrder(orderId: string, adminId: string, transaction: Transaction): Promise<void> {
    const movements = await this.sequelize.query<{ stockItemId: string; consumptionId: string; quantity: string }>(
      `SELECT m."stockItemId", m."orderProductConsumptionId" AS "consumptionId", -m.quantity AS quantity
       FROM "StockMovements" m JOIN "OrderProductConsumptions" c ON c.id = m."orderProductConsumptionId"
       JOIN "OrderProducts" op ON op.id = c."orderProductId"
       WHERE op."orderId" = :orderId AND m.type = 'sale' ORDER BY m."stockItemId", m.id`,
      { replacements: { orderId }, type: QueryTypes.SELECT, transaction },
    )
    for (const movement of movements) {
      const replacements = { ...movement, adminId }
      const inserted = await this.sequelize.query<{ id: string }>(
        `INSERT INTO "StockMovements" ("stockItemId", "orderProductConsumptionId", "adminId", type, quantity, reason)
         VALUES (:stockItemId, :consumptionId, :adminId, 'reversal', :quantity, 'Devolução no cancelamento')
         ON CONFLICT ("orderProductConsumptionId", type) DO NOTHING RETURNING id`,
        { replacements, type: QueryTypes.SELECT, transaction },
      )
      if (inserted.length) {
        const changed = await this.sequelize.query<{ id: string }>(
          `UPDATE "StockItems" SET balance = balance + CAST(:quantity AS NUMERIC), "updatedAt" = NOW()
          WHERE id = :stockItemId AND balance + CAST(:quantity AS NUMERIC) <= 999999999999.999 RETURNING id`,
          {
            replacements,
            type: QueryTypes.SELECT,
            transaction,
          },
        )
        if (!changed.length) throw new ApplicationError('VALIDATION_ERROR', 'A devolução excede o limite de saldo do item de estoque.')
      }
    }
  }
}
