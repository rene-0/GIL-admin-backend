import { CreateOpeningHourExceptionController } from "../../../../../presentation/controllers/http/opening-hour-exception/create-opening-hour-exception-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { createOpeningHourExceptionSchema } from "../../../../../presentation/validation/schemas/opening-hour-exception/create-opening-hour-exception-schema"
import { makeCreateOpeningHourException } from "../../../usecases/opening-hour-exception/create-opening-hour-exception-factory"

export const makeCreateOpeningHourExceptionController = (): CreateOpeningHourExceptionController => {
  return new CreateOpeningHourExceptionController(makeCreateOpeningHourException(), new SchemaValidator(createOpeningHourExceptionSchema))
}
