import { GetOpeningHoursController } from "../../../../../presentation/controllers/http/opening-hour/get-opening-hours-controller"
import { makeGetOpeningHours } from "../../../usecases/opening/get-opening-hours-factory"

export const makeGetOpeningHoursController = (): GetOpeningHoursController => {
  return new GetOpeningHoursController(makeGetOpeningHours())
}
