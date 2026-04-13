import { GetIngredientController } from "../../../../../presentation/controllers/http/ingredient/get-ingredient-controller"
import { makeGetIngredient } from "../../../usecases/ingredient/get-ingredient-factory"

export const makeGetIngredientController = (): GetIngredientController => {
  return new GetIngredientController(makeGetIngredient())
}
