import { Date } from "../value-objects/Date"
import { Ingredient } from "./Ingredient"

export class Product {
  private readonly _createdAt: Date
  private readonly _updatedAt: Date
  constructor(
    private readonly _id: string,
    private readonly _name: string,
    private readonly _price: number,
    private readonly _ingredients: Ingredient[],
    _createdAtString: string,
    _updatedAtString: string,
    private readonly _active: boolean,
  ) {
    this._createdAt = new Date(_createdAtString)
    this._updatedAt = new Date(_updatedAtString)
  }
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
      ingredients: this.ingredients.map((ingredient) => ingredient.toJson()),
      createdAt: this.createdAt.formattedDate,
      updatedAt: this.updatedAt.formattedDate,
    }
  }
}
