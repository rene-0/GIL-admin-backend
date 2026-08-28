import { Admin } from "./Admin"
import { Contact } from "./Contact"
import { OrderProduct } from "./OrderProduct"
import { User } from "./User"

export class Order {
  constructor(
    private readonly _id: string,
    private readonly _status: "canceled" | "pending" | "accepted" | "done",
    private readonly _orderProducts: OrderProduct[],
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _paymentType: "card" | "money",
    private readonly _address: string | null,
    private readonly _user?: User,
    private readonly _admin?: Admin,
    private readonly _contact?: Contact,
  ) {}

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

  get total() {
    let total = 0
    this._orderProducts.forEach((orderProduct) => {
      total += orderProduct.product.price * orderProduct.quantity
    })
    return total
  }

  toJson() {
    return {
      id: this._id,
      status: this._status,
      user: this._user?.toJson(),
      admin: this._admin?.toJson(),
      contact: this._contact?.toJson(),
      total: this.total,
      orderProducts: this._orderProducts.map((orderProduct) => orderProduct.toJson()),
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    }
  }
}
