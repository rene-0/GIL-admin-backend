import { Date } from '../value-objects/Date'

export class EstablishmentTable {
  private readonly _createdAt: Date
  private readonly _updatedAt: Date

  constructor(
    private readonly _id: string,
    private readonly _name: string,
    private readonly _active: boolean,
    createdAt: string,
    updatedAt: string,
  ) {
    this._createdAt = new Date(createdAt)
    this._updatedAt = new Date(updatedAt)
  }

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
      createdAt: this.createdAt.formattedDate,
      updatedAt: this.updatedAt.formattedDate,
    }
  }
}
