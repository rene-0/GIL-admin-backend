import { OpeningHourExceptionPeriod } from "./OpeningHourExceptionPeriod"

export class OpeningHourException {
  constructor(
    private readonly _id: number,
    private readonly _startDate: string,
    private readonly _endDate: string,
    private readonly _type: "open" | "closed",
    private readonly _reason: string,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _exceptionPeriods: OpeningHourExceptionPeriod[],
  ) {}

  get id(): number {
    return this._id
  }

  get startDate(): string {
    return this._startDate
  }

  get endDate(): string {
    return this._endDate
  }

  get type(): "open" | "closed" {
    return this._type
  }

  get reason(): string {
    return this._reason
  }

  get createdAt(): string {
    return this._createdAt
  }

  get updatedAt(): string {
    return this._updatedAt
  }

  get exceptionPeriods(): OpeningHourExceptionPeriod[] {
    return this._exceptionPeriods
  }

  toJson() {
    return {
      id: this.id,
      startDate: this.startDate,
      endDate: this.endDate,
      type: this.type,
      reason: this.reason,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      exceptionPeriods: this.exceptionPeriods.map((period) => period.toJson()),
    }
  }
}
