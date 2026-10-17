import { Order } from '../../../domain/models/entities/Order'
import { OrderProductConsumption } from '../../../domain/models/entities/OrderProductConsumption'
import { OrderProductModification } from '../../../domain/models/entities/OrderProductModification'

type Dated = {
  createdAt: string
  updatedAt: string
}

type Person = Dated & {
  id: string
  name: string
  email: string
}

export type OrderProductRecord = Dated & {
  id: string
  quantity: number
  pricePaid: number
  modifications: OrderProductModification[]
  consumptions: OrderProductConsumption[]
  product: Dated & {
    id: string
    name: string
    price: number
    active: boolean
    type: 'composed' | 'simple'
    stockItemId: string | null
    ingredients: Array<Dated & { id: string; name: string }>
  }
}

type Table = {
  id: string
  name: string
  active: boolean
  createdAt: string
  updatedAt: string
}

export type OrderRecord = Dated & {
  id: string
  status: Order['status']
  returnToStock: boolean | null
  user?: Person & { phoneNumber: string }
  admin?: Person
  contact?: Dated & { id: string; name: string; phoneNumber: string; lastMessageAt: string | null }
  deliveryType: 'delivery' | 'takeout' | 'dine_in'
  paymentType: 'money' | 'card'
  address: string | null
  deliveryFee: number | null
  orderProducts: OrderProductRecord[]
  table?: Table | null
}
