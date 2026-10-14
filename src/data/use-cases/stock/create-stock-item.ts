import { StockItem } from '../../../domain/models/entities/StockItem'
import { ICreateStockItem } from '../../../domain/use-cases/stock/create-stock-item'
import { CreateStockItemRepository } from '../../protocols/stock/create-stock-item-repository'

export class CreateStockItem implements ICreateStockItem {
  constructor(private readonly repository: CreateStockItemRepository) {}

  async createStockItem({ name, unit }: ICreateStockItem.Request): Promise<ICreateStockItem.Response> {
    const item = await this.repository.createStockItem({ name, unit })
    return new StockItem(item.id, item.name, item.unit, item.balance, item.createdAt, item.updatedAt)
  }
}
