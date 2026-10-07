export type OrderProductModification = {
  id: string
  ingredientId: string
  ingredientName: string
  stockItemId: string
  type: 'add' | 'remove'
  quantity: number
  quantityDelta: number
  priceDelta: number
}
