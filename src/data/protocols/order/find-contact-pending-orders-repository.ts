import { Admin } from '../../../domain/models/entities/Admin'
import { User } from '../../../domain/models/entities/User'

export interface FindContactPendingOrdersRepository {
  findContactPendingOrders: (
    request: FindContactPendingOrdersRepository.Request,
  ) => Promise<FindContactPendingOrdersRepository.Response>
}

export namespace FindContactPendingOrdersRepository {
  export type Request = {
    contactId: string
  }

  export type Response = Order[]

  type Order = {
    id: string
    status: 'canceled' | 'pending' | 'accepted' | 'done'
    user?: OrderUser
    admin?: OrderAdmin
    orderProducts: OrderProduct[]
    deliveryType: 'delivery' | 'takeout' | 'dine_in'
    paymentType: 'card' | 'money'
    address: string | null
    tableId: string | null
    tableName: string | null
    deliveryFee: number | null
    createdAt: string
    updatedAt: string
  }

  export type OrderProduct = {
    id: string
    product: Product
    quantity: number
    paidPrice: number
    createdAt: string
    updatedAt: string
  }

  export type QueryResponse = {
    order: {
      id: Order['id']
      status: Order['status']
      deliveryType: Order['deliveryType']
      paymentType: Order['paymentType']
      address: Order['address']
      tableId: string | null
      tableName: string | null
      deliveryFee: number | null
      createdAt: string
      updatedAt: string
    }
    user?: OrderUser
    admin?: OrderAdmin
    orderProduct: {
      id: string
      quantity: number
      paidPrice: number
      createdAt: string
      updatedAt: string
      ingredient?: OrderIngredient
    }
    product: Product
  }

  type OrderUser = {
    id: User['id']
    name: User['name']
    email: User['email']
    phoneNumber: User['phoneNumber']
    createdAt: string
    updatedAt: string
  }

  type OrderAdmin = {
    id: Admin['id']
    name: Admin['name']
    email: Admin['email']
    createdAt: string
    updatedAt: string
  }

  type Product = {
    id: string
    name: string
    price: number
    active: boolean
    ingredients: OrderIngredient[]
    createdAt: string
    updatedAt: string
  }

  type OrderIngredient = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}
