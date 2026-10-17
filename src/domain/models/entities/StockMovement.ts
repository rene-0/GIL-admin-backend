export type ManualStockMovementType = 'entry' | 'adjustment' | 'loss'
export type StockMovementType = ManualStockMovementType | 'sale' | 'reversal'

export class StockMovement {
  constructor(
    private readonly _id: string,
    private readonly _stockItemId: string,
    private readonly _orderProductConsumptionId: string | null,
    private readonly _adminId: string,
    private readonly _type: StockMovementType,
    private readonly _quantity: number,
    private readonly _reason: string,
    private readonly _createdAt: string,
    private readonly _adminName?: string,
    private readonly _orderId?: string | null,
  ) {
    this._quantity = Number(_quantity)
  }

  get id() {
    return this._id
  }
  get stockItemId() {
    return this._stockItemId
  }
  get orderProductConsumptionId() {
    return this._orderProductConsumptionId
  }
  get adminId() {
    return this._adminId
  }
  get type() {
    return this._type
  }
  get quantity() {
    return this._quantity
  }
  get reason() {
    return this._reason
  }
  get createdAt() {
    return this._createdAt
  }

  toJson() {
    return {
      id: this.id,
      stockItemId: this.stockItemId,
      orderProductConsumptionId: this.orderProductConsumptionId,
      adminId: this.adminId,
      adminName: this._adminName,
      orderId: this._orderId,
      type: this.type,
      quantity: this.quantity,
      reason: this.reason,
      createdAt: this.createdAt,
    }
  }
}
