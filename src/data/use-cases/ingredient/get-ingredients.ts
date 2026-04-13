import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { IGetIngredients } from "../../../domain/use-cases/ingredient/get-ingredients"
import { GetIngredientsRepository } from "../../protocols/ingredient/get-ingredients-repository"

export class GetIngredients implements IGetIngredients {
  constructor(private readonly getIngredientsRepository: GetIngredientsRepository) {}

  async getIngredients(): Promise<IGetIngredients.Response> {
    const ingredients = await this.getIngredientsRepository.getIngredients()
    return ingredients.map((ingredient) => new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt))
  }
}
