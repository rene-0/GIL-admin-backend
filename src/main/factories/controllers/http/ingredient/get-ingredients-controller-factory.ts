import { GetIngredientsController } from "../../../../../presentation/controllers/http/ingredient/get-ingredients-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { getIngredientsSchema } from "../../../../../presentation/validation/schemas/get-ingredients-schema"
import { makeGetIngredients } from "../../../usecases/ingredient/get-ingredients-factory"

export const makeGetIngredientsController = (): GetIngredientsController => {
  return new GetIngredientsController(makeGetIngredients(), new SchemaValidator(getIngredientsSchema))
}
