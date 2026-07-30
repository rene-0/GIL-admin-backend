export class OpeningHourExceptionPeriod {
  constructor(
    private readonly _id: number,
    private readonly _start: string,
    private readonly _end: string,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _openingHourExceptionId: number,
  ) {}

  get id(): number {
    return this._id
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

  get openingHourExceptionId(): number {
    return this._openingHourExceptionId
  }

  toJson() {
    return {
      id: this.id,
      start: this.start,
      end: this.end,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      openingHourExceptionId: this.openingHourExceptionId,
    }
  }
}
