import { OpeningPeriod } from "./OpeningPeriod"

export class OpeningHour {
  constructor(
    private readonly _id: number,
    private readonly _enabled: boolean,
    private readonly _name: string,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _openingPeriods: OpeningPeriod[],
  ) {}

  get id(): number {
    return this._id
  }

  get enabled(): boolean {
    return this._enabled
  }

  get name(): string {
    return this._name
  }

  get createdAt(): string {
    return this._createdAt
  }

  get updatedAt(): string {
    return this._updatedAt
  }

  get openingPeriods(): OpeningPeriod[] {
    return this._openingPeriods
  }

  toJson() {
    return {
      id: this.id,
      enabled: this.enabled,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      openingPeriods: this.openingPeriods.map((period) => period.toJson()),
    }
  }
}
