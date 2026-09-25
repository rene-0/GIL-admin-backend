import { CreateIngredient } from '../../data/use-cases/ingredient/create-ingredient'
import { DeleteIngredient } from '../../data/use-cases/ingredient/delete-ingredient'
import { GetIngredient } from '../../data/use-cases/ingredient/get-ingredient'
import { GetIngredients } from '../../data/use-cases/ingredient/get-ingredients'
import { UpdateIngredient } from '../../data/use-cases/ingredient/update-ingredient'
import { IngredientRepository } from '../../infrastructure/db/postgres/repositories/ingredient-repository'
import { CreateIngredientController } from '../../presentation/controllers/http/ingredient/create-ingredient-controller'
import { DeleteIngredientController } from '../../presentation/controllers/http/ingredient/delete-ingredient-controller'
import { GetIngredientController } from '../../presentation/controllers/http/ingredient/get-ingredient-controller'
import { GetIngredientsController } from '../../presentation/controllers/http/ingredient/get-ingredients-controller'
import { UpdateIngredientController } from '../../presentation/controllers/http/ingredient/update-ingredient-controller'

export const composeIngredientContext = () => {
  const repository = new IngredientRepository()
  return {
    create: new CreateIngredientController(new CreateIngredient(repository)),
    list: new GetIngredientsController(new GetIngredients(repository)),
    get: new GetIngredientController(new GetIngredient(repository)),
    update: new UpdateIngredientController(new UpdateIngredient(repository)),
    delete: new DeleteIngredientController(new DeleteIngredient(repository)),
  }
}

