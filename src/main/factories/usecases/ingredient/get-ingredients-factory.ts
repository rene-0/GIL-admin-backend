import { GetIngredients } from "../../../../data/use-cases/ingredient/get-ingredients"
import { IngredientRepository } from "../../../../infrastructure/db/postgres/repositories/ingredient-repository"

export const makeGetIngredients = (): GetIngredients => {
  return new GetIngredients(new IngredientRepository())
}
