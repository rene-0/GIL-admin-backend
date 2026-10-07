import { ModificationRequest } from '../../stock/order-consumption'

export type OrderProductInput = {
  id: string
  quantity: number
  modifications?: ModificationRequest[]
}
