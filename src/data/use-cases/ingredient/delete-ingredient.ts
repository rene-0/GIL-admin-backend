import { IDeleteIngredient } from "../../../domain/use-cases/ingredient/delete-ingredient"
import { DeleteIngredientRepository } from "../../protocols/ingredient/delete-ingredient-repository"

export class DeleteIngredient implements IDeleteIngredient {
  constructor(private readonly deleteIngredientRepository: DeleteIngredientRepository) {}

  async deleteIngredient(request: IDeleteIngredient.Request): Promise<IDeleteIngredient.Response> {
    return this.deleteIngredientRepository.deleteIngredient({ id: request.id })
  }
}
