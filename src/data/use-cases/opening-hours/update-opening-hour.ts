import { OpeningHour } from "../../../domain/models/entities/OpeningHour"
import { OpeningPeriod } from "../../../domain/models/entities/OpeningPeriod"
import { IUpdateOpeningHour } from "../../../domain/use-cases/opening-hour/update-opening-hour"
import { FindOpeningHourByIdRepository } from "../../protocols/opening-hour/find-opening-hour-by-id-repository copy"
import { UpdateOpeningHourRepository } from "../../protocols/opening-hour/update-opening-hour-repository"

export class UpdateOpeningHour implements IUpdateOpeningHour {
  constructor(private readonly openingHoursRepository: UpdateOpeningHourRepository & FindOpeningHourByIdRepository) {}

  async updateOpeningHour(request: IUpdateOpeningHour.Request): Promise<IUpdateOpeningHour.Response> {
    const updatedOpeningHours = await this.openingHoursRepository.updateOpeningHour(request)
    if (!updatedOpeningHours) {
      throw new Error("Opening hour not found")
    }

    const openingHour = await this.openingHoursRepository.findOpeningHourById(updatedOpeningHours.id)

    if (!openingHour) {
      throw new Error("Opening hour not found")
    }
    return new OpeningHour(
      openingHour.id,
      openingHour.enabled,
      openingHour.name,
      openingHour.createdAt,
      openingHour.updatedAt,
      openingHour.openingPeriods.map(
        (period) => new OpeningPeriod(period.id, openingHour.id, period.start, period.end, period.createdAt, period.updatedAt),
      ),
    )
  }
}
