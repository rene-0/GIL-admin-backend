import { Ingredient } from '../../../domain/models/entities/Ingredient'
import { Product } from '../../../domain/models/entities/Product'
import { ProductRecord } from '../../protocols/product/product-record'

export const mapProduct = (product: ProductRecord): Product => new Product(
  product.id,
  product.name,
  product.price,
  product.ingredients.map(ingredient => new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)),
  product.createdAt,
  product.updatedAt,
  product.active,
  product.type,
  product.stockItemId,
  product.recipe,
)
