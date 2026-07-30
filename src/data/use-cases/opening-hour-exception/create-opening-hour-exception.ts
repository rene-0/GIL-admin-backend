import { OpeningHourException } from "../../../domain/models/entities/OpeningHourException"
import { OpeningHourExceptionPeriod } from "../../../domain/models/entities/OpeningHourExceptionPeriod"
import { ICreateOpeningHourException } from "../../../domain/use-cases/opening-hour-exception/create-opening-hour-exception"
import { CreateOpeningHourExceptionRepository } from "../../protocols/opening-hour-exception/create-opening-hour-exception-repository"
import { FindOpeningHourExceptionByIdRepository } from "../../protocols/opening-hour-exception/find-opening-hour-exception-by-id-repository"

export class CreateOpeningHourException implements ICreateOpeningHourException {
  constructor(private readonly openingHourExceptionRepository: CreateOpeningHourExceptionRepository & FindOpeningHourExceptionByIdRepository) {}

  async createOpeningHourException(request: ICreateOpeningHourException.Request): Promise<ICreateOpeningHourException.Response> {
    const createdException = await this.openingHourExceptionRepository.createOpeningHourException(request)

    if (!createdException) {
      throw new Error("Erro ao criar OpeningHourException")
    }

    const openingHourException = await this.openingHourExceptionRepository.findOpeningHourExceptionById(createdException.id)

    if (!openingHourException) {
      throw new Error("Erro ao buscar OpeningHourException")
    }

    return new OpeningHourException(
      openingHourException.id,
      openingHourException.startDate,
      openingHourException.endDate,
      openingHourException.type,
      openingHourException.reason,
      openingHourException.createdAt,
      openingHourException.updatedAt,
      openingHourException.exceptionPeriods.map(
        (period) =>
          new OpeningHourExceptionPeriod(period.id, period.start, period.end, period.createdAt, period.updatedAt, period.openingHourExceptionId),
      ),
    )
  }
}
