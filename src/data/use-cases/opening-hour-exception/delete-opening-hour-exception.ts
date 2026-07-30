import { IDeleteOpeningHourException } from "../../../domain/use-cases/opening-hour-exception/delete-opening-hour-exception"
import { DeleteOpeningHourExceptionRepository } from "../../protocols/opening-hour-exception/delete-opening-hour-exception-repository"

export class DeleteOpeningHourException implements IDeleteOpeningHourException {
  constructor(private readonly openingHourExceptionRepository: DeleteOpeningHourExceptionRepository) {}

  async deleteOpeningHourException(request: IDeleteOpeningHourException.Request): Promise<IDeleteOpeningHourException.Response> {
    return this.openingHourExceptionRepository.deleteOpeningHourException(request)
  }
}
