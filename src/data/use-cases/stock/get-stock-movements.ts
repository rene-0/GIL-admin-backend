import { StockMovement } from '../../../domain/models/entities/StockMovement'
import { IGetStockMovements } from '../../../domain/use-cases/stock/get-stock-movements'
import { GetStockMovementsRepository } from '../../protocols/stock/get-stock-movements-repository'

export class GetStockMovements implements IGetStockMovements {
  constructor(private readonly repository: GetStockMovementsRepository) {}

  async getStockMovements({ stockItemId, adminId, offset, limit }: IGetStockMovements.Request): Promise<IGetStockMovements.Response> {
    const result = await this.repository.getStockMovements({ stockItemId, adminId, offset, limit })
    return {
      data: result.data.map(
        (movement) =>
          new StockMovement(
            movement.id,
            movement.stockItemId,
            movement.orderProductConsumptionId,
            movement.adminId,
            movement.type,
            movement.quantity,
            movement.reason,
            movement.createdAt,
            movement.adminName,
            movement.orderId,
          ),
      ),
      total: result.total,
      offset: result.offset,
      limit: result.limit,
    }
  }
}
