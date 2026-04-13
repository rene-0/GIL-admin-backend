import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { IGetIngredient } from "../../../domain/use-cases/ingredient/get-ingredient"
import { GetIngredientRepository } from "../../protocols/ingredient/get-ingredient-repository"

export class GetIngredient implements IGetIngredient {
  constructor(private readonly getIngredientRepository: GetIngredientRepository) {}

  async getIngredient(request: IGetIngredient.Request): Promise<IGetIngredient.Response> {
    const ingredient = await this.getIngredientRepository.getIngredient({ id: request.id })
    if (!ingredient) {
      return null
    }
    return new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)
  }
}
