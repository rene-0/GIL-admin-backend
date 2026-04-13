import { CreateIngredientController } from "../../../../../presentation/controllers/http/ingredient/create-ingredient-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { createIngredientSchema } from "../../../../../presentation/validation/schemas/ingredient-schema"
import { makeCreateIngredient } from "../../../usecases/ingredient/create-ingredient-factory"

export const makeCreateIngredientController = (): CreateIngredientController => {
  return new CreateIngredientController(makeCreateIngredient(), new SchemaValidator(createIngredientSchema))
}
