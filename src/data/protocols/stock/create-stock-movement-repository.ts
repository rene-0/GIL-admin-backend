import { ManualStockMovementType, StockMovementType } from '../../../domain/models/entities/StockMovement'
import { CreateStockItemRepository } from './create-stock-item-repository'

export interface CreateStockMovementRepository {
  createStockMovement: (request: CreateStockMovementRepository.Request) => Promise<CreateStockMovementRepository.Response>
}

export namespace CreateStockMovementRepository {
  export type Request = {
    stockItemId: string
    adminId: string
    type: ManualStockMovementType
    quantity: number
    reason: string
  }
  export type Movement = {
    adminName?: string
    orderId?: string | null
    id: string
    stockItemId: string
    orderProductConsumptionId: string | null
    adminId: string
    type: StockMovementType
    quantity: number
    reason: string
    createdAt: string
  }
  export type Response = { stockItem: CreateStockItemRepository.Response; movement: Movement }
}
