import { RecipeIngredient, StockProduct } from '../../../domain/stock/order-consumption'

export type ProductRecord = {
  id: string
  name: string
  price: number
  active: boolean
  type: StockProduct['type']
  stockItemId: string | null
  recipe: RecipeIngredient[]
  ingredients: Array<{ id: string; name: string; createdAt: string; updatedAt: string }>
  createdAt: string
  updatedAt: string
}
