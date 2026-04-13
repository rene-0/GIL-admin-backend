import { UpdateIngredient } from "../../../../data/use-cases/ingredient/update-ingredient"
import { IngredientRepository } from "../../../../infrastructure/db/postgres/repositories/ingredient-repository"

export const makeUpdateIngredient = (): UpdateIngredient => {
  return new UpdateIngredient(new IngredientRepository())
}
