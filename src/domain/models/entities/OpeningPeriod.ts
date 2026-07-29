export class OpeningPeriod {
  constructor(
    private readonly _id: string,
    private readonly _openingHourId: number,
    private readonly _start: string,
    private readonly _end: string,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
  ) {}

  get id(): string {
    return this._id
  }

  get openingHourId(): number {
    return this._openingHourId
  }

  get start(): string {
    return this._start
  }

  get end(): string {
    return this._end
  }

  get createdAt(): string {
    return this._createdAt
  }

  get updatedAt(): string {
    return this._updatedAt
  }

  toJson() {
    return {
      id: this.id,
      openingHourId: this.openingHourId,
      start: this.start,
      end: this.end,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}
