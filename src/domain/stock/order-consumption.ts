import { ApplicationError } from '../errors/application-error'

export type ModificationRequest = { ingredientId: string; type: 'add' | 'remove'; quantity: number }
export type RecipeIngredient = {
  ingredientId: string
  stockItemId: string
  quantity: number
  canAdd: boolean
  canRemove: boolean
  additionalQuantity: number
  additionalPrice: number
  removalDiscount: number
}
export type StockProduct = {
  type: 'composed' | 'simple'
  price: number
  stockItemId: string | null
  recipe: RecipeIngredient[]
}

const invalid = (message: string): never => {
  throw new ApplicationError('VALIDATION_ERROR', message)
}
const MAX_MONEY = 999999999999
const MAX_AMOUNT = 999999999999999
// Quantities use thousandths of the item's base unit; prices use cents.
export function scaled(value: number, scale: number): number {
  const text = String(value)
  if (!/^-?\d+(\.\d+)?$/.test(text) || ![100, 1000].includes(scale)) invalid('Quantidade ou valor inválido.')
  const precision = scale === 100 ? 2 : 3
  const [whole, fraction = ''] = text.replace('-', '').split('.')
  if (/[1-9]/.test(fraction.slice(precision))) invalid('Quantidade ou valor com precisão inválida.')
  const result = (BigInt(whole) * BigInt(scale) + BigInt(fraction.slice(0, precision).padEnd(precision, '0'))) * (text.startsWith('-') ? -1n : 1n)
  if (result > BigInt(Number.MAX_SAFE_INTEGER) || result < BigInt(Number.MIN_SAFE_INTEGER)) invalid('Quantidade ou valor fora do limite.')
  return Number(result)
}

export function calculateConsumption(product: StockProduct, quantity: number, modifications: ModificationRequest[] = []) {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000) {
    invalid('Quantidade de produtos inválida.')
  }
  if (!Array.isArray(modifications) || modifications.length > 100) {
    invalid('Alterações inválidas.')
  }
  let price = scaled(product.price, 100)
  if (price < 0 || price > MAX_MONEY) {
    invalid('Preço inválido.')
  }
  const consumed = new Map<string, number>()
  const addConsumption = (stockItemId: string, amount: number) => {
    const total = (consumed.get(stockItemId) ?? 0) + amount
    if (!Number.isSafeInteger(total) || total < 0 || total > MAX_AMOUNT) {
      invalid('Consumo excede o limite permitido.')
    }
    consumed.set(stockItemId, total)
  }

  const snapshots: Array<ModificationRequest & { stockItemId: string; quantityDelta: number; priceDelta: number }> = []
  if (product.type === 'simple') {
    if (!product.stockItemId || modifications.length || product.recipe.length) {
      invalid('Produto simples deve ter estoque próprio e não permite alterações de ingredientes.')
    }
    consumed.set(product.stockItemId!, 1000)
  } else if (product.type === 'composed') {
    if (product.stockItemId || !product.recipe.length) {
      invalid('Produto composto precisa de receita.')
    }

    const recipe = new Map<string, RecipeIngredient>()
    for (const ingredient of product.recipe) {
      if (recipe.has(ingredient.ingredientId)) {
        invalid('Ingrediente duplicado na receita.')
      }
      recipe.set(ingredient.ingredientId, ingredient)
      const amount = scaled(ingredient.quantity, 1000)

      if (amount < 0 || amount > MAX_AMOUNT) {
        invalid('Quantidade da receita inválida.')
      }
      const additionalAmount = scaled(ingredient.additionalQuantity, 1000)
      const additionalPrice = scaled(ingredient.additionalPrice, 100)
      const removalDiscount = scaled(ingredient.removalDiscount, 100)
      if (
        additionalAmount < 0 ||
        additionalAmount > MAX_AMOUNT ||
        additionalPrice < 0 ||
        additionalPrice > MAX_MONEY ||
        removalDiscount < 0 ||
        removalDiscount > MAX_MONEY
      ) {
        invalid('Configuração de preços ou quantidades inválida.')
      }
      if (ingredient.canAdd && additionalAmount === 0) {
        invalid('O adicional precisa de uma quantidade positiva.')
      }
      if (amount === 0 && (!ingredient.canAdd || ingredient.canRemove)) {
        invalid('Ingrediente opcional deve permitir adicional e não pode ser removido.')
      }
      addConsumption(ingredient.stockItemId, amount)
    }

    const seen = new Set<string>()
    for (const modification of modifications) {
      if (!modification || typeof modification.ingredientId !== 'string') {
        invalid('Alteração inválida.')
      }
      const ingredient = recipe.get(modification.ingredientId)
      if (!ingredient || seen.has(modification.ingredientId)) {
        invalid('Alteração desconhecida ou duplicada.')
      }
      seen.add(modification.ingredientId)
      if (!Number.isSafeInteger(modification.quantity) || modification.quantity < 1 || modification.quantity > 1000) {
        invalid('Quantidade de alterações inválida.')
      }
      let quantityDelta: number
      let priceDelta: number
      if (modification.type === 'add') {
        if (!ingredient!.canAdd || Number(ingredient!.additionalQuantity) <= 0) {
          invalid('Adicional não permitido.')
        }
        quantityDelta = scaled(ingredient!.additionalQuantity, 1000) * modification.quantity
        priceDelta = scaled(ingredient!.additionalPrice, 100) * modification.quantity
      } else if (modification.type === 'remove') {
        if (!ingredient!.canRemove || modification.quantity !== 1 || Number(ingredient!.quantity) <= 0) {
          invalid('Remoção não permitida.')
        }
        quantityDelta = -scaled(ingredient!.quantity, 1000)
        priceDelta = -scaled(ingredient!.removalDiscount, 100)
      } else {
        invalid('Tipo de alteração inválido.')
      }
      if (
        !Number.isSafeInteger(quantityDelta!) ||
        Math.abs(quantityDelta!) > MAX_AMOUNT ||
        !Number.isSafeInteger(priceDelta!) ||
        Math.abs(priceDelta!) > MAX_MONEY
      ) {
        invalid('Alteração excede os limites de quantidade ou preço.')
      }
      price += priceDelta!
      addConsumption(ingredient!.stockItemId, quantityDelta!)
      snapshots.push({ ...modification, stockItemId: ingredient!.stockItemId, quantityDelta: quantityDelta! / 1000, priceDelta: priceDelta! / 100 })
    }
  } else {
    invalid('Tipo de produto inválido.')
  }

  if (!Number.isSafeInteger(price) || price < 0 || price > MAX_MONEY || !Number.isSafeInteger(price * quantity)) {
    invalid('Preço final inválido.')
  }

  const consumptions = [...consumed]
    .map(([stockItemId, amount]) => {
      const total = amount * quantity
      if (!Number.isSafeInteger(total) || total < 0 || total > MAX_AMOUNT) {
        invalid('Consumo inválido.')
      }
      return { stockItemId, quantity: total / 1000 }
    })
    .filter((item) => item.quantity > 0)
  return {
    unitPrice: price / 100,
    modifications: snapshots,
    consumptions,
  }
}
