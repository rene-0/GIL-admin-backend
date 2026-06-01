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
    const ingredient = await this.sequelize.query<CreateIngredientRepository.Response>(
      `
      insert into "Ingredients" (name, "createdAt", "updatedAt")
      values (:name, NOW(), NOW())
      returning id, name, "createdAt", "updatedAt"
    `,
      {
        replacements: { name: request.name },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    return ingredient
  }

  async getIngredients({ offset, limit, name }: GetIngredientsRepository.Request): Promise<GetIngredientsRepository.Response> {
    const countFilterSql = name ? `where lower(name) like :name` : ""
    const countSql = `
      select count(*) as total
      from "Ingredients"
      ${countFilterSql}
    `

    const replacements: any = { limit, offset }
    if (name) {
      replacements.name = `%${name.trim().toLowerCase()}%`
    }

    const [countResult] = await this.sequelize.query<{ total: number }>(countSql, {
      replacements,
      type: QueryTypes.SELECT,
    })

    const searchSql = name ? `where lower(name) like :name` : ""
    const ingredients = await this.sequelize.query<GetIngredientsRepository.Ingredient>(
      `
      select id, name, "createdAt", "updatedAt"
      from "Ingredients"
      ${searchSql}
      order by "createdAt" desc
      limit :limit offset :offset
    `,
      {
        replacements,
        type: QueryTypes.SELECT,
      },
    )

    return {
      data: ingredients,
      total: Number(countResult.total),
      offset,
      limit,
    }
  }

  async getIngredient(request: GetIngredientRepository.Request): Promise<GetIngredientRepository.Response> {
    const ingredient = await this.sequelize.query<GetIngredientRepository.Response>(
      `
      select id, name, "createdAt", "updatedAt"
      from "Ingredients"
      where id = :id
    `,
      {
        replacements: { id: request.id },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    return ingredient
  }

  async updateIngredient(request: UpdateIngredientRepository.Request): Promise<UpdateIngredientRepository.Response> {
    const ingredient = await this.sequelize.query<UpdateIngredientRepository.Response>(
      `
      update "Ingredients"
      set name = :name,
          "updatedAt" = NOW()
      where id = :id
      returning id, name, "createdAt", "updatedAt"
    `,
      {
        replacements: { id: request.id, name: request.name },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    return ingredient
  }

  async deleteIngredient(request: DeleteIngredientRepository.Request): Promise<DeleteIngredientRepository.Response> {
    const result = await this.sequelize.query(
      `
      delete from "Ingredients"
      where id = :id
    `,
      {
        replacements: { id: request.id },
        type: QueryTypes.DELETE,
      },
    )

    return Array.isArray(result) && result[1] > 0
  }
}
