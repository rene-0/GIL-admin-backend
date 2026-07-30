import { CreateOpeningHourException } from "../../../../data/use-cases/opening-hour-exception/create-opening-hour-exception"
import { OpeningHourExceptionRepository } from "../../../../infrastructure/db/postgres/repositories/opening-hour-exception-repository"

export const makeCreateOpeningHourException = (): CreateOpeningHourException => {
  return new CreateOpeningHourException(new OpeningHourExceptionRepository())
}
