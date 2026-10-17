import { CreateStockMovementRepository } from './create-stock-movement-repository'

export interface GetStockMovementsRepository {
  getStockMovements: (request: GetStockMovementsRepository.Request) => Promise<GetStockMovementsRepository.Response>
}

export namespace GetStockMovementsRepository {
  export type Request = {
    stockItemId?: string
    adminId?: string
    offset: number
    limit: number
  }

  export type Response = {
    data: Movement[]
    total: number
    offset: number
    limit: number
  }

  export type Movement = CreateStockMovementRepository.Movement
}
