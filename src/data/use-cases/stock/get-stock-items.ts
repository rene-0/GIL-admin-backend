import { StockItem } from '../../../domain/models/entities/StockItem'
import { IGetStockItems } from '../../../domain/use-cases/stock/get-stock-items'
import { GetStockItemsRepository } from '../../protocols/stock/get-stock-items-repository'

export class GetStockItems implements IGetStockItems {
  constructor(private readonly repository: GetStockItemsRepository) {}

  async getStockItems({ offset, limit, name }: IGetStockItems.Request): Promise<IGetStockItems.Response> {
    const result = await this.repository.getStockItems({ offset, limit, name })
    return {
      data: result.data.map(item => new StockItem(item.id, item.name, item.unit, item.balance, item.createdAt, item.updatedAt)),
      total: result.total,
      offset: result.offset,
      limit: result.limit,
    }
  }
}
