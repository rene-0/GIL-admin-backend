import { QueryTypes } from 'sequelize'
import { GetOrderStockRepository } from '../../../../data/protocols/stock/get-order-stock-repository'
import { IGetOrderStock } from '../../../../domain/use-cases/stock/get-order-stock'
import { SequelizeHelper } from '../helpers/sequelize-helper'

export class OrderStockRepository implements GetOrderStockRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async getOrderStock({ id }: GetOrderStockRepository.Request): Promise<GetOrderStockRepository.Response> {
    const [order] = await this.sequelize.query<IGetOrderStock.Response>(
      `SELECT
        o.id,
        o.status,
        o."returnToStock",
        COALESCE (
          (
            SELECT json_agg(
              json_build_object(
                'orderProductId', op.id::text,
                'productId', op."productId"::text,
                'pricePaid', op."pricePaid",
                'quantity', op.quantity,
                'modifications', COALESCE(
                  (
                    SELECT json_agg(
                      json_build_object(
                        'id', m.id::text,
                        'orderProductId', m."orderProductId"::text,
                        'ingredientId', m."ingredientId"::text,
                        'stockItemId', m."stockItemId"::text,
                        'type', m.type,
                        'quantity', m.quantity,
                        'quantityDelta', m."quantityDelta",
                        'priceDelta', m."priceDelta"
                      ) ORDER BY m.id
                    )
                    FROM "OrderProductModifications" m
                    WHERE m."orderProductId" = op.id
                  ), '[]'::json
                ),
                'consumptions', COALESCE(
                  (
                    SELECT json_agg(json_build_object(
                      'id', c.id::text,
                      'orderProductId', c."orderProductId"::text,
                      'stockItemId', c."stockItemId"::text,
                      'quantity', c.quantity
                    ) ORDER BY c.id)
                    FROM "OrderProductConsumptions" c
                    WHERE c."orderProductId" = op.id), '[]'::json
                )
            ) ORDER BY op.id)
            FROM "OrderProducts" op WHERE op."orderId" = o.id
          ), '[]'::json
        ) AS products
        FROM "Orders" o
        WHERE o.id = :id`,
      {
        replacements: { id },
        type: QueryTypes.SELECT,
      },
    )
    return order ?? null
  }
}
