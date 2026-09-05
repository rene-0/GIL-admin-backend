import { Product } from './Product'

export class OrderProduct {
  constructor(
    private readonly _id: string,
    private readonly _orderId: string,
    private readonly _product: Product,
    private readonly _quantity: number,
    private readonly _paidPrice: number,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
  ) {}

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

  get paidPrice(): number {
    return this._paidPrice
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
      paidPrice: this._paidPrice,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}
