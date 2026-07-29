import { ICanUpdateOpeningHour } from "../../../domain/use-cases/can/can-update-opening-hour"

export class CanUpdateOpeningHour implements ICanUpdateOpeningHour {
  constructor() {}
  async canUpdateOpeningHour(request: ICanUpdateOpeningHour.Request): Promise<ICanUpdateOpeningHour.Response> {
    const startGreaterThanEnd = request.openingPeriods.find(({ start, end }) => start > end)

    if (startGreaterThanEnd) {
      return {
        error: true,
        type: "StartGreaterThanEnd",
        message: `O período tem o início ${startGreaterThanEnd.start} maior que o fim ${startGreaterThanEnd.end}`,
      }
    }

    let firstOverlapStartPeriodIndex
    let secondOverlapStartPeriodIndex
    request.openingPeriods.forEach((period, index, array) =>
      array.some(({ start, end }, i) => {
        // console.log("period.start", period.start)
        // console.log("period.start > start, period.start < end", period.start > start, period.start < end)
        // console.table([start, end])
        if (period.start > start && period.start < end) {
          firstOverlapStartPeriodIndex = index
          secondOverlapStartPeriodIndex = i
          return true
        }
        return false
      }),
    )

    if (firstOverlapStartPeriodIndex && secondOverlapStartPeriodIndex) {
      return {
        error: true,
        type: "TimeOverlapWithOtherPeriod1",
        message: `O período ${firstOverlapStartPeriodIndex + 1} e o período ${secondOverlapStartPeriodIndex + 1} se sobrepõem`,
      }
    }

    let firstOverlapEndPeriodIndex
    let secondOverlapEndPeriodIndex
    request.openingPeriods.find((period, index, array) =>
      array.some(({ start, end }, i) => {
        if (period.end < end && period.end > start) {
          firstOverlapEndPeriodIndex = index
          secondOverlapEndPeriodIndex = i
          return true
        }
        return false
      }),
    )

    if (firstOverlapEndPeriodIndex && secondOverlapEndPeriodIndex) {
      return {
        error: true,
        type: "TimeOverlapWithOtherPeriod2",
        message: `O período ${firstOverlapEndPeriodIndex + 1} e o período ${secondOverlapEndPeriodIndex + 1} se sobrepõem`,
      }
    }

    return {
      error: false,
    }
  }
}
