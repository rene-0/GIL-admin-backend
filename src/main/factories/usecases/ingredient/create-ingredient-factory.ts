import { CreateIngredient } from "../../../../data/use-cases/ingredient/create-ingredient"
import { IngredientRepository } from "../../../../infrastructure/db/postgres/repositories/ingredient-repository"

export const makeCreateIngredient = (): CreateIngredient => {
  return new CreateIngredient(new IngredientRepository())
}
