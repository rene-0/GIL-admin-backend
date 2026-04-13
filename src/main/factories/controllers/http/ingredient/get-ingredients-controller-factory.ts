import { GetIngredientsController } from "../../../../../presentation/controllers/http/ingredient/get-ingredients-controller"
import { makeGetIngredients } from "../../../usecases/ingredient/get-ingredients-factory"

export const makeGetIngredientsController = (): GetIngredientsController => {
  return new GetIngredientsController(makeGetIngredients())
}
