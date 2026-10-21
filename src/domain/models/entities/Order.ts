import { scaled } from '../../stock/order-consumption'
import { Admin } from './Admin'
import { Contact } from './Contact'
import { EstablishmentTable } from './EstablishmentTable'
import { OrderProduct } from './OrderProduct'
import { User } from './User'

export class Order {
  constructor(
    private readonly _id: string,
    private readonly _status: 'canceled' | 'pending' | 'accepted' | 'done',
    private readonly _orderProducts: OrderProduct[],
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _paymentType: 'card' | 'money',
    private readonly _address: string | null,
    private readonly _deliveryType: 'delivery' | 'takeout' | 'dine_in',
    private readonly _deliveryFee: number | null,
    private readonly _user?: User,
    private readonly _admin?: Admin,
    private readonly _contact?: Contact,
    private readonly _table: EstablishmentTable | null = null,
    private readonly _returnToStock: boolean | null = null,
  ) {
    this._deliveryFee = _deliveryFee === null || _deliveryFee === undefined ? null : Number(_deliveryFee)
  }

  get id() {
    return this._id
  }
  get status() {
    return this._status
  }
  get user() {
    return this._user
  }
  get admin() {
    return this._admin
  }
  get contact() {
    return this._contact
  }
  get table() {
    return this._table
  }
  get orderProducts() {
    return this._orderProducts
  }
  get createdAt() {
    return this._createdAt
  }
  get updatedAt() {
    return this._updatedAt
  }
  get paymentType() {
    return this._paymentType
  }
  get address() {
    return this._address
  }
  get deliveryType() {
    return this._deliveryType
  }

  get deliveryFee() {
    return this._deliveryFee
  }

  get total() {
    let total = 0
    this._orderProducts.forEach((orderProduct) => {
      total += scaled(orderProduct.pricePaid, 100) * orderProduct.quantity
    })

    if (this._deliveryType === 'delivery' && this._deliveryFee !== null && this._deliveryFee !== undefined) {
      total += scaled(this._deliveryFee, 100)
    }

    return total / 100
  }

  toJson() {
    return {
      id: this._id,
      status: this._status,
      returnToStock: this._returnToStock,
      user: this._user?.toJson(),
      admin: this._admin?.toJson(),
      contact: this._contact?.toJson(),
      total: this.total,
      paymentType: this.paymentType,
      address: this.address,
      deliveryType: this.deliveryType,
      deliveryFee: this.deliveryFee,
      tableId: this._table?.id ?? null,
      table: this._table?.toJson() ?? null,
      orderProducts: this._orderProducts.map((orderProduct) => orderProduct.toJson()),
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    }
  }
}
