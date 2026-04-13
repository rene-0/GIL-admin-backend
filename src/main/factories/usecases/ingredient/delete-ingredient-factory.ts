import { DeleteIngredient } from "../../../../data/use-cases/ingredient/delete-ingredient"
import { IngredientRepository } from "../../../../infrastructure/db/postgres/repositories/ingredient-repository"

export const makeDeleteIngredient = (): DeleteIngredient => {
  return new DeleteIngredient(new IngredientRepository())
}
