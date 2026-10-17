import { OrderProductConsumption } from './OrderProductConsumption'
import { OrderProductModification } from './OrderProductModification'
import { Product } from './Product'

export class OrderProduct {
  constructor(
    private readonly _id: string,
    private readonly _orderId: string,
    private readonly _product: Product,
    private readonly _quantity: number,
    private readonly _pricePaid: number,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _modifications: OrderProductModification[] = [],
    private readonly _consumptions: OrderProductConsumption[] = [],
  ) {
    this._pricePaid = Number(_pricePaid)
  }

  get id(): string {
    return this._id
  }

  get orderId(): string {
    return this._orderId
  }

  get product(): Product {
    return this._product
  }

  get quantity(): number {
    return this._quantity
  }

  get pricePaid(): number {
    return this._pricePaid
  }

  get modifications(): OrderProductModification[] {
    return this._modifications
  }

  get consumptions(): OrderProductConsumption[] {
    return this._consumptions
  }

  get createdAt(): string {
    return this._createdAt
  }

  get updatedAt(): string {
    return this._updatedAt
  }

  toJson() {
    return {
      id: this._id,
      orderId: this.orderId,
      product: this.product.toJson(),
      quantity: this.quantity,
      pricePaid: this.pricePaid,
      modifications: this.modifications,
      consumptions: this.consumptions,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}
