import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { IUpdateIngredient } from "../../../domain/use-cases/ingredient/update-ingredient"
import { UpdateIngredientRepository } from "../../protocols/ingredient/update-ingredient-repository"

export class UpdateIngredient implements IUpdateIngredient {
  constructor(private readonly updateIngredientRepository: UpdateIngredientRepository) {}

  async updateIngredient(request: IUpdateIngredient.Request): Promise<IUpdateIngredient.Response> {
    const ingredient = await this.updateIngredientRepository.updateIngredient({ id: request.id, name: request.name })
    if (!ingredient) {
      return null
    }
    return new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)
  }
}
