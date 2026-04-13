import { UpdateIngredientController } from "../../../../../presentation/controllers/http/ingredient/update-ingredient-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { updateIngredientSchema } from "../../../../../presentation/validation/schemas/ingredient-schema"
import { makeUpdateIngredient } from "../../../usecases/ingredient/update-ingredient-factory"

export const makeUpdateIngredientController = (): UpdateIngredientController => {
  return new UpdateIngredientController(makeUpdateIngredient(), new SchemaValidator(updateIngredientSchema))
}
