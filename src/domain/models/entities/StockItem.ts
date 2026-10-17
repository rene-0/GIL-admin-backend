export type StockUnit = 'unit' | 'g' | 'ml'

export class StockItem {
  constructor(
    private readonly _id: string,
    private readonly _name: string,
    private readonly _unit: StockUnit,
    private readonly _balance: number,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
  ) {
    this._balance = Number(_balance)
  }

  get id() {
    return this._id
  }
  get name() {
    return this._name
  }
  get unit() {
    return this._unit
  }
  get balance() {
    return this._balance
  }
  get createdAt() {
    return this._createdAt
  }
  get updatedAt() {
    return this._updatedAt
  }

  toJson() {
    return {
      id: this.id,
      name: this.name,
      unit: this.unit,
      balance: this.balance,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}
