import { QueryTypes, Transaction } from 'sequelize'
import { AddProductIngredientRepository } from '../../../../data/protocols/product/add-product-ingredient-repository'
import { CreateProductRepository } from '../../../../data/protocols/product/create-product-repository'
import { DeleteProductRepository } from '../../../../data/protocols/product/delete-product-repository'
import { GetProductRepository } from '../../../../data/protocols/product/get-product-repository'
import { GetProductsRepository } from '../../../../data/protocols/product/get-products-repository'
import { UpdateProductRepository } from '../../../../data/protocols/product/update-product-repository'
import { SequelizeHelper } from '../helpers/sequelize-helper'

export class ProductRepository
  implements GetProductRepository, GetProductsRepository, CreateProductRepository, UpdateProductRepository, DeleteProductRepository, AddProductIngredientRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async getProducts({ limit = undefined, offset = undefined, name = undefined, ids = undefined, active = undefined }: GetProductsRepository.Request): Promise<GetProductsRepository.Response> {
    const conditions: string[] = []
    const replacements: any = {}

    if (active !== undefined) {
      conditions.push(`p.active = :active`)
      replacements.active = active
    }

    if (name) {
      conditions.push(`lower(p.name) like :name`)
      replacements.name = `%${name.trim().toLowerCase()}%`
    }

    if (ids && ids.length > 0) {
      conditions.push(`p.id IN (:ids)`)
      replacements.ids = ids
    }

    const countFilterSql = conditions.length > 0 ? `where ${conditions.join(' AND ')}` : ''
    const countSql = `
      select count(distinct p.id) as total
      from "Products" p
      ${countFilterSql}
    `

    const countResult = await this.sequelize.query<{ total: number }>(countSql, {
      replacements,
      type: QueryTypes.SELECT,
      plain: true,
    })

    const hasPagination = limit !== undefined && offset !== undefined
    const paginationSql = hasPagination ? 'limit :limit offset :offset' : ''
    const searchSql = conditions.length > 0 ? `where ${conditions.join(' AND ')}` : ''

    const products = await this.sequelize.query<GetProductsRepository.QueryResponse>(
      `
      select
        p.id,
        p.name,
        p.price,
        p.active,
        i.id as "ingredient.id",
        i.name as "ingredient.name",
        i."createdAt" as "ingredient.createdAt",
        i."updatedAt" as "ingredient.updatedAt",
        p."createdAt",
        p."updatedAt"
      from (
        select *
        from "Products" p
        ${searchSql}
        order by "createdAt" desc
        ${paginationSql}
      ) p
      left join "ProductsIngredients" pi on pi."productId" = p.id
      left join "Ingredients" i on i.id = pi."ingredientId"
      order by p."createdAt" desc
    `, // Order by has to match the order in the subquery to ensure correct pagination when joining with ingredients
      {
        replacements: {
          ...replacements,
          limit: limit,
          offset: offset,
        },
        type: QueryTypes.SELECT,
        nest: true,
      },
    )

    if (!products || !Array.isArray(products) || products.length === 0) {
      return {
        data: [],
        total: countResult?.total || 0,
        offset: offset,
        limit: limit,
      }
    }

    const productsMap = new Map<string, GetProductsRepository.Response['data'][number]>()
    for (const row of products) {
      const productId = row.id
      if (!productsMap.has(productId)) {
        productsMap.set(productId, {
          id: row.id,
          name: row.name,
          price: row.price,
          active: row.active,
          ingredients: [],
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
        })
      }
      if (row.ingredient.id) {
        productsMap.get(productId)!.ingredients.push({
          id: row.ingredient.id,
          name: row.ingredient.name,
          createdAt: row.ingredient.createdAt,
          updatedAt: row.ingredient.updatedAt,
        })
      }
    }

    return {
      data: Array.from(productsMap.values()),
      total: countResult?.total || 0,
      offset: offset,
      limit: limit,
    }
  }

  async getProduct(request: GetProductRepository.Request): Promise<GetProductRepository.Response> {
    const sql = `
      select
        p.id,
        p.name,
        p.price,
        p.active,
        i.id as "ingredient.id",
        i.name as "ingredient.name",
        i."createdAt" as "ingredient.createdAt",
        i."updatedAt" as "ingredient.updatedAt",
        p."createdAt",
        p."updatedAt"
      from "Products" p
      left join "ProductsIngredients" pi on (pi."productId" = p.id)
      left join "Ingredients" i on (i.id = pi."ingredientId")
      where p.id = :productId
    `
    const queryProduct = await this.sequelize.query<GetProductRepository.QueryResponse>(sql, {
      replacements: { productId: request.productId },
      type: QueryTypes.SELECT,
      nest: true,
    })

    if (!queryProduct || !Array.isArray(queryProduct) || queryProduct.length === 0) {
      return undefined
    }

    const product: GetProductRepository.Response = {
      id: queryProduct[0].id,
      name: queryProduct[0].name,
      price: queryProduct[0].price,
      active: queryProduct[0].active,
      ingredients: [],
      createdAt: queryProduct[0].createdAt,
      updatedAt: queryProduct[0].updatedAt,
    }

    queryProduct.forEach((row) => {
      if (row.ingredient.id) {
        product.ingredients.push({
          id: row.ingredient.id,
          name: row.ingredient.name,
          createdAt: row.ingredient.createdAt,
          updatedAt: row.ingredient.updatedAt,
        })
      }
    })

    return product
  }

  async createProduct(request: CreateProductRepository.Request): Promise<CreateProductRepository.Response> {
    const transaction = await this.sequelize.transaction()

    try {
      const product = await this.sequelize.query<CreateProductRepository.ProductQueryResponse>(
        `
        insert into "Products" (name, price, active, "createdAt", "updatedAt")
        values (:name, :price, :active, NOW(), NOW())
        returning id, name, price, active, "createdAt", "updatedAt"
      `,
        {
          replacements: { name: request.name, price: request.price, active: request.active ?? true },
          type: QueryTypes.SELECT,
          plain: true,
          transaction,
        },
      )

      if (!product) {
        throw new Error('Failed to create product')
      }

      if (request.ingredientIds && request.ingredientIds.length > 0) {
        for (const ingredientId of request.ingredientIds) {
          await this.addProductIngredient({ productId: product.id, ingredientId }, transaction)
        }
      }

      await transaction.commit()
      return product
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async addProductIngredient(request: AddProductIngredientRepository.Request, transaction: Transaction): Promise<void> {
    const ingredientSql = `
      insert into "ProductsIngredients" ("productId", "ingredientId")
      values (:productId, :ingredientId)
    `

    await this.sequelize.query(ingredientSql, {
      replacements: { productId: request.productId, ingredientId: request.ingredientId },
      type: QueryTypes.SELECT,
      transaction,
    })
  }

  async updateProduct({ id, name, price, ingredientIds, active }: UpdateProductRepository.Request): Promise<UpdateProductRepository.Response> {
    const transaction = await this.sequelize.transaction()

    try {
      const product = (await this.sequelize.query(
        `
        update "Products"
        set 
          name = coalesce(:name, name),
          price = coalesce(:price, price),
          active = coalesce(:active, active),
          "updatedAt" = NOW()
        where id = :id
        returning id, name, price, active, "createdAt", "updatedAt"
      `,
        {
          replacements: { id, name: name ?? null, price: price ?? null, active: active ?? null },
          type: QueryTypes.SELECT,
          plain: true,
          transaction,
        },
      )) as UpdateProductRepository.Response

      if (product && ingredientIds !== undefined) {
        await this.sequelize.query('delete from "ProductsIngredients" where "productId" = :productId', {
          replacements: { productId: id },
          type: QueryTypes.DELETE,
          transaction,
        })

        if (ingredientIds.length > 0) {
          for (const ingredientId of ingredientIds) {
            await this.addProductIngredient({ productId: id, ingredientId }, transaction)
          }
        }
      }

      await transaction.commit()
      return product
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async deleteProduct(request: DeleteProductRepository.Request): Promise<DeleteProductRepository.Response> {
    const transaction = await this.sequelize.transaction()

    try {
      await this.sequelize.query('delete from "ProductsIngredients" where "productId" = :productId', {
        replacements: { productId: request.id },
        type: QueryTypes.DELETE,
        transaction,
      })

      const result = await this.sequelize.query(`delete from "Products" where id = :id returning id, name, price`, {
        replacements: { id: request.id },
        transaction,
      })

      await transaction.commit()
      return Array.isArray(result) && result[0].length > 0
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }
}
