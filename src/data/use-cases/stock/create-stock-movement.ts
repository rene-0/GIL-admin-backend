import { ApplicationError } from '../../../domain/errors/application-error'
import { StockItem } from '../../../domain/models/entities/StockItem'
import { StockMovement } from '../../../domain/models/entities/StockMovement'
import { scaled } from '../../../domain/stock/order-consumption'
import { ICreateStockMovement } from '../../../domain/use-cases/stock/create-stock-movement'
import { CreateStockMovementRepository } from '../../protocols/stock/create-stock-movement-repository'

export class CreateStockMovement implements ICreateStockMovement {
  constructor(private readonly repository: CreateStockMovementRepository) {}

  async createStockMovement(request: ICreateStockMovement.Request): Promise<ICreateStockMovement.Response> {
    const { stockItemId, adminId, type, quantity, reason } = request
    if (!adminId) {
      throw new ApplicationError('AUTHENTICATION_REQUIRED', 'Identifique o operador para movimentar o estoque.')
    }
    if (
      !['entry', 'adjustment', 'loss'].includes(type) ||
      !Number.isFinite(quantity) ||
      !scaled(quantity, 1000) ||
      Math.abs(quantity) > 999999999999.999 ||
      (type === 'entry' && quantity <= 0) ||
      (type === 'loss' && quantity >= 0)
    ) {
      throw new ApplicationError('VALIDATION_ERROR', 'Tipo ou quantidade de movimentação inválidos.')
    }

    if (!reason?.trim()) {
      throw new ApplicationError('VALIDATION_ERROR', 'Informe o motivo da movimentação.')
    }

    const result = await this.repository.createStockMovement({ stockItemId, adminId, type, quantity, reason: reason.trim() })
    const item = result.stockItem
    const movement = result.movement
    return {
      stockItem: new StockItem(item.id, item.name, item.unit, item.balance, item.createdAt, item.updatedAt),
      movement: new StockMovement(
        movement.id,
        movement.stockItemId,
        movement.orderProductConsumptionId,
        movement.adminId,
        movement.type,
        movement.quantity,
        movement.reason,
        movement.createdAt,
      ),
    }
  }
}
