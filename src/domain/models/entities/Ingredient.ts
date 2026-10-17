export class Ingredient {
  constructor(
    private readonly _id: string,
    private readonly _name: string,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
  ) {}

  get id() {
    return this._id
  }

  get name() {
    return this._name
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
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}
