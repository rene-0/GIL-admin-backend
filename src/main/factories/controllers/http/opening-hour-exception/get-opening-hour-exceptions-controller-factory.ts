import { GetOpeningHourExceptionsController } from "../../../../../presentation/controllers/http/opening-hour-exception/get-opening-hour-exception-controller"
import { makeGetOpeningHourExceptions } from "../../../usecases/opening-hour-exception/get-opening-hour-exception-factory"

export const makeGetOpeningHourExceptionsController = (): GetOpeningHourExceptionsController => {
  return new GetOpeningHourExceptionsController(makeGetOpeningHourExceptions())
}
