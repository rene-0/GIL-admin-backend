import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { IGetIngredients } from "../../../domain/use-cases/ingredient/get-ingredients"
import { GetIngredientsRepository } from "../../protocols/ingredient/get-ingredients-repository"

export class GetIngredients implements IGetIngredients {
  constructor(private readonly getIngredientsRepository: GetIngredientsRepository) {}

  async getIngredients({ offset, limit, name }: IGetIngredients.Request): Promise<IGetIngredients.Response> {
    const result = await this.getIngredientsRepository.getIngredients({ offset, limit, name })

    return {
      data: result.data.map((ingredient) => new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)),
      total: result.total,
      offset: result.offset,
      limit: result.limit,
    }
  }
}
