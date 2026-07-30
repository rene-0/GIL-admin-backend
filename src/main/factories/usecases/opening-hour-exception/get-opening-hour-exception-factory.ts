import { GetOpeningHourExceptions } from "../../../../data/use-cases/opening-hour-exception/get-opening-hour-exception"
import { OpeningHourExceptionRepository } from "../../../../infrastructure/db/postgres/repositories/opening-hour-exception-repository"

export const makeGetOpeningHourExceptions = (): GetOpeningHourExceptions => {
  return new GetOpeningHourExceptions(new OpeningHourExceptionRepository())
}
