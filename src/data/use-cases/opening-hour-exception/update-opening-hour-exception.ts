import { OpeningHourException } from "../../../domain/models/entities/OpeningHourException"
import { OpeningHourExceptionPeriod } from "../../../domain/models/entities/OpeningHourExceptionPeriod"
import { IUpdateOpeningHourException } from "../../../domain/use-cases/opening-hour-exception/update-opening-hour-exception"
import { FindOpeningHourExceptionByIdRepository } from "../../protocols/opening-hour-exception/find-opening-hour-exception-by-id-repository"
import { UpdateOpeningHourExceptionRepository } from "../../protocols/opening-hour-exception/update-opening-hour-exception-repository"

export class UpdateOpeningHourException implements IUpdateOpeningHourException {
  constructor(private readonly openingHourExceptionRepository: UpdateOpeningHourExceptionRepository & FindOpeningHourExceptionByIdRepository) {}

  async updateOpeningHourException(request: IUpdateOpeningHourException.Request): Promise<IUpdateOpeningHourException.Response> {
    const updateResult = await this.openingHourExceptionRepository.updateOpeningHourException(request)
    if (!updateResult) {
      throw new Error("Unable to find opening hour exception")
    }

    const exception = await this.openingHourExceptionRepository.findOpeningHourExceptionById(request.id)
    if (!exception) {
      throw new Error("Unable to find opening hour exception")
    }

    return new OpeningHourException(
      exception.id,
      exception.startDate,
      exception.endDate,
      exception.type,
      exception.reason,
      exception.createdAt,
      exception.updatedAt,
      exception.exceptionPeriods.map(
        (period) =>
          new OpeningHourExceptionPeriod(period.id, period.start, period.end, period.createdAt, period.updatedAt, period.openingHourExceptionId),
      ),
    )
  }
}
