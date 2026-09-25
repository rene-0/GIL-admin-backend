import { CanUpdateOpeningHour } from '../../data/use-cases/can/can-update-opening-hour'
import { CreateOpeningHourException } from '../../data/use-cases/opening-hour-exception/create-opening-hour-exception'
import { DeleteOpeningHourException } from '../../data/use-cases/opening-hour-exception/delete-opening-hour-exception'
import { GetOpeningHourExceptions } from '../../data/use-cases/opening-hour-exception/get-opening-hour-exception'
import { UpdateOpeningHourException } from '../../data/use-cases/opening-hour-exception/update-opening-hour-exception'
import { GetOpeningHours } from '../../data/use-cases/opening-hours/get-opening-hours'
import { UpdateOpeningHour } from '../../data/use-cases/opening-hours/update-opening-hour'
import { OpeningHourExceptionRepository } from '../../infrastructure/db/postgres/repositories/opening-hour-exception-repository'
import { OpeningHourRepository } from '../../infrastructure/db/postgres/repositories/opening-hour-repository'
import { CreateOpeningHourExceptionController } from '../../presentation/controllers/http/opening-hour-exception/create-opening-hour-exception-controller'
import { DeleteOpeningHourExceptionController } from '../../presentation/controllers/http/opening-hour-exception/delete-opening-hour-exception-controller'
import { GetOpeningHourExceptionsController } from '../../presentation/controllers/http/opening-hour-exception/get-opening-hour-exception-controller'
import { UpdateOpeningHourExceptionController } from '../../presentation/controllers/http/opening-hour-exception/update-opening-hour-exception-controller'
import { GetOpeningHoursController } from '../../presentation/controllers/http/opening-hour/get-opening-hours-controller'
import { UpdateOpeningHourController } from '../../presentation/controllers/http/opening-hour/update-opening-hour-controller'

export const composeOpeningHoursContext = () => {
  const openingRepository = new OpeningHourRepository()
  const exceptionRepository = new OpeningHourExceptionRepository()
  return {
    get: new GetOpeningHoursController(new GetOpeningHours(openingRepository)),
    update: new UpdateOpeningHourController(new UpdateOpeningHour(openingRepository), new CanUpdateOpeningHour()),
    exceptions: {
      list: new GetOpeningHourExceptionsController(new GetOpeningHourExceptions(exceptionRepository)),
      create: new CreateOpeningHourExceptionController(new CreateOpeningHourException(exceptionRepository)),
      update: new UpdateOpeningHourExceptionController(new UpdateOpeningHourException(exceptionRepository)),
      delete: new DeleteOpeningHourExceptionController(new DeleteOpeningHourException(exceptionRepository)),
    },
  }
}

export const openingHoursContext = composeOpeningHoursContext()

