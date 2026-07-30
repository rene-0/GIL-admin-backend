import { OpeningHourException } from "../../../domain/models/entities/OpeningHourException"
import { OpeningHourExceptionPeriod } from "../../../domain/models/entities/OpeningHourExceptionPeriod"
import { IGetOpeningHourExceptions } from "../../../domain/use-cases/opening-hour-exception/get-opening-hour-exception"
import { GetOpeningHourExceptionsRepository } from "../../protocols/opening-hour-exception/get-opening-hour-exceptions-repository"

export class GetOpeningHourExceptions implements IGetOpeningHourExceptions {
  constructor(private readonly openingHourExceptionsRepository: GetOpeningHourExceptionsRepository) {}
  async getOpeningHourExceptions(): Promise<IGetOpeningHourExceptions.Response> {
    const openingException = await this.openingHourExceptionsRepository.getOpeningHourExceptions()

    return openingException.map(
      (exception) =>
        new OpeningHourException(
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
        ),
    )
  }
}
