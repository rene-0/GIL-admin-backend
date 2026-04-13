import { GetIngredient } from "../../../../data/use-cases/ingredient/get-ingredient"
import { IngredientRepository } from "../../../../infrastructure/db/postgres/repositories/ingredient-repository"

export const makeGetIngredient = (): GetIngredient => {
  return new GetIngredient(new IngredientRepository())
}
