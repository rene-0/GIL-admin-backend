import { QueryTypes, Transaction } from 'sequelize'
import { CreateProductRepository } from '../../../../data/protocols/product/create-product-repository'
import { DeleteProductRepository } from '../../../../data/protocols/product/delete-product-repository'
import { GetProductRepository } from '../../../../data/protocols/product/get-product-repository'
import { GetProductsRepository } from '../../../../data/protocols/product/get-products-repository'
import { ProductRecord } from '../../../../data/protocols/product/product-record'
import { UpdateProductRepository } from '../../../../data/protocols/product/update-product-repository'
import { ApplicationError } from '../../../../domain/errors/application-error'
import { calculateConsumption, RecipeIngredient, StockProduct } from '../../../../domain/stock/order-consumption'
import { SequelizeHelper } from '../helpers/sequelize-helper'

type ProductRow = Omit<ProductRecord, 'ingredients' | 'recipe'> & {
  ingredient: ProductRecord['ingredients'][number]
  recipe: RecipeIngredient
}

export class ProductRepository
  implements GetProductRepository, GetProductsRepository, CreateProductRepository, UpdateProductRepository, DeleteProductRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  private filters({ active, name, ids }: GetProductsRepository.Request) {
    const conditions: string[] = []
    const replacements: Record<string, any> = {}
    if (active !== undefined) {
      conditions.push('p.active = :active')
      replacements.active = active
    }
    if (name) {
      conditions.push('lower(p.name) like :name')
      replacements.name = `%${name.trim().toLowerCase()}%`
    }
    if (ids !== undefined) {
      conditions.push(ids.length ? 'p.id IN (:ids)' : 'FALSE')
      replacements.ids = ids
    }
    return { where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', replacements }
  }

  private async readProducts(request: GetProductsRepository.Request, transaction?: Transaction): Promise<ProductRecord[]> {
    const { where, replacements } = this.filters(request)
    const pagination = request.limit !== undefined ? 'LIMIT :limit OFFSET :offset' : ''
    const rows = await this.sequelize.query<ProductRow>(
      `
      SELECT p.id, p.name, p.price, p.active, p.type, p."stockItemId", p."createdAt", p."updatedAt",
        i.id AS "ingredient.id", i.name AS "ingredient.name",
        i."createdAt" AS "ingredient.createdAt", i."updatedAt" AS "ingredient.updatedAt",
        pi."ingredientId" AS "recipe.ingredientId", pi."stockItemId" AS "recipe.stockItemId",
        pi.quantity AS "recipe.quantity", pi."canAdd" AS "recipe.canAdd", pi."canRemove" AS "recipe.canRemove",
        pi."additionalQuantity" AS "recipe.additionalQuantity", pi."additionalPrice" AS "recipe.additionalPrice",
        pi."removalDiscount" AS "recipe.removalDiscount"
      FROM (
        SELECT * FROM "Products" p ${where}
        ORDER BY p."createdAt" DESC, p.id DESC ${pagination}
      ) p
      LEFT JOIN "ProductIngredients" pi ON pi."productId" = p.id
      LEFT JOIN "Ingredients" i ON i.id = pi."ingredientId"
      ORDER BY p."createdAt" DESC, p.id DESC, pi.id
    `,
      {
        replacements: { ...replacements, limit: request.limit, offset: request.offset ?? 0 },
        type: QueryTypes.SELECT,
        nest: true,
        transaction,
      },
    )
    const products = new Map<string, ProductRecord>()
    for (const row of rows) {
      if (!products.has(row.id)) {
        products.set(row.id, {
          id: row.id,
          name: row.name,
          price: Number(row.price),
          active: row.active,
          type: row.type,
          stockItemId: row.stockItemId,
          ingredients: [],
          recipe: [],
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
        })
      }
      const product = products.get(row.id)!
      if (row.ingredient?.id) {
        product.ingredients.push(row.ingredient)
      }
      if (row.recipe?.ingredientId) {
        product.recipe.push({
          ...row.recipe,
          quantity: Number(row.recipe.quantity),
          additionalQuantity: Number(row.recipe.additionalQuantity),
          additionalPrice: Number(row.recipe.additionalPrice),
          removalDiscount: Number(row.recipe.removalDiscount),
        })
      }
    }
    return [...products.values()]
  }

  async getProducts(request: GetProductsRepository.Request): Promise<GetProductsRepository.Response> {
    const { where, replacements } = this.filters(request)
    const [count] = await this.sequelize.query<{ total: string }>(`SELECT count(*) AS total FROM "Products" p ${where}`, {
      replacements,
      type: QueryTypes.SELECT,
    })
    return {
      data: await this.readProducts(request),
      total: Number(count.total),
      offset: request.offset ?? 0,
      limit: request.limit ?? 10,
    }
  }

  async getProduct({ productId }: GetProductRepository.Request): Promise<GetProductRepository.Response> {
    const [product] = await this.readProducts({ ids: [productId] })
    return product
  }

  private async validateStockConfiguration(product: StockProduct, transaction: Transaction): Promise<void> {
    calculateConsumption(product, 1)
    const stockIds = [...new Set(product.type === 'simple' ? [product.stockItemId!] : product.recipe.map((item) => item.stockItemId))]
    const stockItems = await this.sequelize.query<{ id: string; unit: string }>('SELECT id, unit FROM "StockItems" WHERE id IN (:ids) ORDER BY id FOR SHARE', {
      replacements: { ids: stockIds },
      type: QueryTypes.SELECT,
      transaction,
    })
    if (stockItems.length !== stockIds.length) {
      throw new ApplicationError('VALIDATION_ERROR', 'Um item de estoque informado não existe.')
    }
    if (product.type === 'simple' && stockItems[0].unit !== 'unit') {
      throw new ApplicationError('VALIDATION_ERROR', 'Produto simples deve usar um item de estoque controlado em unidades.')
    }
    const units = new Map(stockItems.map((item) => [item.id, item.unit]))
    if (
      product.recipe.some(
        (ingredient) =>
          units.get(ingredient.stockItemId) === 'unit' &&
          (!Number.isInteger(Number(ingredient.quantity)) || !Number.isInteger(Number(ingredient.additionalQuantity))),
      )
    ) {
      throw new ApplicationError('VALIDATION_ERROR', 'Ingredientes controlados por unidade exigem quantidades inteiras na receita e nos adicionais.')
    }
    if (product.recipe.length) {
      const ingredients = await this.sequelize.query<{ id: string }>('SELECT id FROM "Ingredients" WHERE id IN (:ids) ORDER BY id FOR KEY SHARE', {
        replacements: { ids: product.recipe.map((item) => item.ingredientId) },
        type: QueryTypes.SELECT,
        transaction,
      })
      if (ingredients.length !== product.recipe.length) {
        throw new ApplicationError('VALIDATION_ERROR', 'Um ingrediente informado na receita não existe.')
      }
    }
  }

  private async replaceRecipe(productId: string, recipe: RecipeIngredient[], transaction: Transaction): Promise<void> {
    await this.sequelize.query('DELETE FROM "ProductIngredients" WHERE "productId" = :productId', {
      replacements: { productId },
      transaction,
    })
    for (const ingredient of recipe) {
      await this.sequelize.query(
        `
        INSERT INTO "ProductIngredients"
          ("productId", "ingredientId", "stockItemId", quantity, "canAdd", "canRemove",
           "additionalQuantity", "additionalPrice", "removalDiscount", "createdAt", "updatedAt")
        VALUES
          (:productId, :ingredientId, :stockItemId, :quantity, :canAdd, :canRemove,
           :additionalQuantity, :additionalPrice, :removalDiscount, NOW(), NOW())
      `,
        { replacements: { productId, ...ingredient }, transaction },
      )
    }
  }

  async createProduct(request: CreateProductRepository.Request): Promise<CreateProductRepository.Response> {
    return this.sequelize.transaction(async (transaction) => {
      const config: StockProduct = {
        type: request.type,
        price: request.price,
        stockItemId: request.stockItemId ?? null,
        recipe: request.recipe ?? [],
      }
      await this.validateStockConfiguration(config, transaction)
      const [created] = await this.sequelize.query<{ id: string }>(
        `
        INSERT INTO "Products" (name, price, active, type, "stockItemId", "createdAt", "updatedAt")
        VALUES (:name, :price, :active, :type, :stockItemId, NOW(), NOW())
        RETURNING id
      `,
        {
          replacements: { name: request.name, price: config.price, active: request.active ?? true, type: config.type, stockItemId: config.stockItemId },
          type: QueryTypes.SELECT,
          transaction,
        },
      )
      await this.replaceRecipe(created.id, config.recipe, transaction)
      const [product] = await this.readProducts({ ids: [created.id] }, transaction)
      return product
    })
  }

  async updateProduct(request: UpdateProductRepository.Request): Promise<UpdateProductRepository.Response> {
    return this.sequelize.transaction(async (transaction) => {
      // Order snapshots take FOR SHARE on this row, so they see one complete recipe.
      const [locked] = await this.sequelize.query<{ id: string }>('SELECT id FROM "Products" WHERE id = :id FOR UPDATE', {
        replacements: { id: request.id },
        type: QueryTypes.SELECT,
        transaction,
      })
      if (!locked) {
        return null
      }
      const [current] = await this.readProducts({ ids: [request.id] }, transaction)
      const type = request.type ?? current.type
      const config: StockProduct = {
        type,
        price: request.price ?? current.price,
        stockItemId: request.stockItemId !== undefined ? request.stockItemId : type === 'composed' ? null : current.stockItemId,
        recipe: request.recipe ?? (type === 'simple' ? [] : current.recipe),
      }
      await this.validateStockConfiguration(config, transaction)
      await this.sequelize.query(
        `
        UPDATE "Products" SET name = :name, price = :price, active = :active,
          type = :type, "stockItemId" = :stockItemId, "updatedAt" = NOW()
        WHERE id = :id
      `,
        {
          replacements: {
            id: request.id,
            name: request.name ?? current.name,
            price: config.price,
            active: request.active ?? current.active,
            type: config.type,
            stockItemId: config.stockItemId,
          },
          transaction,
        },
      )
      if (request.recipe !== undefined || type !== current.type) {
        await this.replaceRecipe(request.id, config.recipe, transaction)
      }
      const [product] = await this.readProducts({ ids: [request.id] }, transaction)
      return product
    })
  }

  async deleteProduct({ id }: DeleteProductRepository.Request): Promise<DeleteProductRepository.Response> {
    return this.sequelize.transaction(async (transaction) => {
      const [product] = await this.sequelize.query<{ id: string }>('SELECT id FROM "Products" WHERE id = :id FOR UPDATE', {
        replacements: { id },
        type: QueryTypes.SELECT,
        transaction,
      })
      if (!product) {
        return false
      }
      const [orderProduct] = await this.sequelize.query<{ id: string }>('SELECT id FROM "OrderProducts" WHERE "productId" = :id LIMIT 1', {
        replacements: { id },
        type: QueryTypes.SELECT,
        transaction,
      })
      if (orderProduct) {
        throw new ApplicationError('VALIDATION_ERROR', 'Desative o produto para preservar o histórico dos pedidos.')
      }
      await this.replaceRecipe(id, [], transaction)
      await this.sequelize.query('DELETE FROM "Products" WHERE id = :id', { replacements: { id }, transaction })
      return true
    })
  }
}
