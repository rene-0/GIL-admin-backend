import { QueryTypes } from "sequelize"
import { CreateIngredientRepository } from "../../../../data/protocols/ingredient/create-ingredient-repository"
import { DeleteIngredientRepository } from "../../../../data/protocols/ingredient/delete-ingredient-repository"
import { GetIngredientRepository } from "../../../../data/protocols/ingredient/get-ingredient-repository"
import { GetIngredientsRepository } from "../../../../data/protocols/ingredient/get-ingredients-repository"
import { UpdateIngredientRepository } from "../../../../data/protocols/ingredient/update-ingredient-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class IngredientRepository
  implements CreateIngredientRepository, GetIngredientsRepository, GetIngredientRepository, UpdateIngredientRepository, DeleteIngredientRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async createIngredient(request: CreateIngredientRepository.Request): Promise<CreateIngredientRepository.Response> {
    const sql = `
      insert into "Ingredients" (name, "createdAt", "updatedAt")
      values (:name, NOW(), NOW())
      returning id, name, "createdAt", "updatedAt"
    `
    const ingredient = (await this.sequelize!.query<any>(sql, {
      replacements: { name: request.name },
      type: QueryTypes.SELECT,
      plain: true,
    } as any)) as CreateIngredientRepository.Response

    return ingredient
  }

  async getIngredients(): Promise<GetIngredientsRepository.Response> {
    const sql = `
      select id, name, "createdAt", "updatedAt"
      from "Ingredients"
      order by name
    `
    const ingredients = await this.sequelize!.query<GetIngredientsRepository.IngredientRow>(sql, {
      type: QueryTypes.SELECT,
    })

    return ingredients
  }

  async getIngredient(request: GetIngredientRepository.Request): Promise<GetIngredientRepository.Response> {
    const sql = `
      select id, name, "createdAt", "updatedAt"
      from "Ingredients"
      where id = :id
    `
    const ingredient = (await this.sequelize!.query<any>(sql, {
      replacements: { id: request.id },
      type: QueryTypes.SELECT,
      plain: true,
    } as any)) as GetIngredientRepository.Response

    return ingredient || null
  }

  async updateIngredient(request: UpdateIngredientRepository.Request): Promise<UpdateIngredientRepository.Response> {
    const sql = `
      update "Ingredients"
      set name = :name,
          "updatedAt" = NOW()
      where id = :id
      returning id, name, "createdAt", "updatedAt"
    `
    const ingredient = (await this.sequelize!.query<any>(sql, {
      replacements: { id: request.id, name: request.name },
      type: QueryTypes.SELECT,
      plain: true,
    } as any)) as UpdateIngredientRepository.Response

    return ingredient || null
  }

  async deleteIngredient(request: DeleteIngredientRepository.Request): Promise<DeleteIngredientRepository.Response> {
    const sql = `
      delete from "Ingredients"
      where id = :id
    `
    const result = await this.sequelize!.query(sql, {
      replacements: { id: request.id },
      type: QueryTypes.DELETE,
    })

    return Array.isArray(result) && result[1] > 0
  }
}
