import { Admin } from '../../../domain/models/entities/Admin'
import { Contact } from '../../../domain/models/entities/Contact'
import { Order } from '../../../domain/models/entities/Order'
import { User } from '../../../domain/models/entities/User'

export interface GetOrderRepository {
  getOrder: (request: GetOrderRepository.Request) => Promise<GetOrderRepository.Response>
}

export namespace GetOrderRepository {
  export type Request = { orderId: string }

  export type Response = {
    id: Order['id']
    status: Order['status']
    user?: OrderUser
    admin?: OrderAdmin
    table: EstalbeshimentTable | null
    contact?: OrderContact
    deliveryType: 'delivery' | 'takeout' | 'dine_in'
    orderProducts: OrderProduct[]
    createdAt: string
    updatedAt: string
    paymentType: 'card' | 'money'
    address: string | null
    tableId: string | null
    deliveryFee: number | null
  } | null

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
      createdAt: string
      updatedAt: string
      paymentType: 'card' | 'money'
      deliveryType: 'delivery' | 'takeout' | 'dine_in'
      address: string | null
      tableId: string | null
      deliveryFee: number | null
    }
    user?: OrderUser
    admin?: OrderAdmin
    table: EstalbeshimentTable | null
    contact?: OrderContact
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

  type OrderContact = {
    id: Contact['id']
    name: Contact['name']
    phoneNumber: Contact['phoneNumber']
    lastMessageAt: string | null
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

  type EstalbeshimentTable = {
    id: string
    name: string
    active: boolean
    createdAt: string
    updatedAt: string
  }
}
