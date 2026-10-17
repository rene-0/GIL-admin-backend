export class EstablishmentTable {
  constructor(
    private readonly _id: string,
    private readonly _name: string,
    private readonly _active: boolean,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
  ) {}

  get id() {
    return this._id
  }

  get name() {
    return this._name
  }

  get active() {
    return this._active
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
      active: this.active,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}
