import { DeleteIngredientController } from "../../../../../presentation/controllers/http/ingredient/delete-ingredient-controller"
import { makeDeleteIngredient } from "../../../usecases/ingredient/delete-ingredient-factory"

export const makeDeleteIngredientController = (): DeleteIngredientController => {
  return new DeleteIngredientController(makeDeleteIngredient())
}
