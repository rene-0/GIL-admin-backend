import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { ICreateIngredient } from "../../../domain/use-cases/ingredient/create-ingredient"
import { CreateIngredientRepository } from "../../protocols/ingredient/create-ingredient-repository"

export class CreateIngredient implements ICreateIngredient {
  constructor(private readonly createIngredientRepository: CreateIngredientRepository) {}

  async createIngredient(request: ICreateIngredient.Request): Promise<ICreateIngredient.Response> {
    const ingredient = await this.createIngredientRepository.createIngredient({ name: request.name })
    return new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)
  }
}
