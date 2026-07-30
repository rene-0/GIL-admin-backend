import { DeleteOpeningHourException } from "../../../../data/use-cases/opening-hour-exception/delete-opening-hour-exception"
import { OpeningHourExceptionRepository } from "../../../../infrastructure/db/postgres/repositories/opening-hour-exception-repository"

export const makeDeleteOpeningHourException = (): DeleteOpeningHourException => {
  return new DeleteOpeningHourException(new OpeningHourExceptionRepository())
}
