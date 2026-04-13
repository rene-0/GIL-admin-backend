import { Transaction } from "sequelize"

export interface AddProductIngredientRepository {
  addProductIngredient: (request: AddProductIngredientRepository.Request, transaction: Transaction) => Promise<void>
}

export namespace AddProductIngredientRepository {
  export type Request = {
    productId: string
    ingredientId: string
  }
}
