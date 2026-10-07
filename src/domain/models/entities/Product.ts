import { Ingredient } from "./Ingredient"
import { RecipeIngredient, StockProduct } from '../../stock/order-consumption'

export class Product {
  constructor(
    private readonly _id: string,
    private readonly _name: string,
    private readonly _price: number,
    private readonly _ingredients: Ingredient[],
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _active: boolean,
    private readonly _type?: StockProduct['type'],
    private readonly _stockItemId: string | null = null,
    private readonly _recipe: RecipeIngredient[] = [],
  ) {}
  get id() {
    return this._id
  }
  get name() {
    return this._name
  }
  get price() {
    return this._price
  }
  get active() {
    return this._active
  }
  get ingredients() {
    return this._ingredients
  }
  get type() {
    return this._type
  }
  get stockItemId() {
    return this._stockItemId
  }
  get recipe() {
    return this._recipe
  }
  get createdAt() {
    return this._createdAt
  }
  get updatedAt() {
    return this._updatedAt
  }

  toJson() {
    return {
      id: this.id,
      name: this.name,
      price: this.price,
      active: this.active,
      type: this.type,
      stockItemId: this.stockItemId,
      recipe: this.recipe,
      ingredients: this.ingredients.map((ingredient) => ingredient.toJson()),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}
