import { OpeningHour } from "../../../domain/models/entities/OpeningHour"
import { OpeningPeriod } from "../../../domain/models/entities/OpeningPeriod"
import { IGetOpeningHours } from "../../../domain/use-cases/opening-hour/get-opening-hours"
import { GetOpeningHoursRepository } from "../../protocols/opening-hour/get-opening-hours-repository"

export class GetOpeningHours implements IGetOpeningHours {
  constructor(private readonly openingHoursRepository: GetOpeningHoursRepository) {}

  async getOpeningHours(): Promise<IGetOpeningHours.Response> {
    const openingHours = await this.openingHoursRepository.getOpeningHours()
    return openingHours.map(
      (openingHour) =>
        new OpeningHour(
          openingHour.id,
          openingHour.enabled,
          openingHour.name,
          openingHour.createdAt,
          openingHour.updatedAt,
          openingHour.openingPeriods.map(
            (period) => new OpeningPeriod(period.id, period.openingHourId, period.start, period.end, period.createdAt, period.updatedAt),
          ),
        ),
    )
  }
}
