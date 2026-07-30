import { UpdateOpeningHourException } from "../../../../data/use-cases/opening-hour-exception/update-opening-hour-exception"
import { OpeningHourExceptionRepository } from "../../../../infrastructure/db/postgres/repositories/opening-hour-exception-repository"

export const makeUpdateOpeningHourException = (): UpdateOpeningHourException => {
  return new UpdateOpeningHourException(new OpeningHourExceptionRepository())
}
