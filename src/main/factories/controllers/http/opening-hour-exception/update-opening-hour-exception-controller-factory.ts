import { UpdateOpeningHourExceptionController } from "../../../../../presentation/controllers/http/opening-hour-exception/update-opening-hour-exception-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { updateOpeningHourExceptionSchema } from "../../../../../presentation/validation/schemas/opening-hour-exception/update-opening-hour-exception-schema"
import { makeUpdateOpeningHourException } from "../../../usecases/opening-hour-exception/update-opening-hour-exception-factory"

export const makeUpdateOpeningHourExceptionController = (): UpdateOpeningHourExceptionController => {
  return new UpdateOpeningHourExceptionController(makeUpdateOpeningHourException(), new SchemaValidator(updateOpeningHourExceptionSchema))
}
