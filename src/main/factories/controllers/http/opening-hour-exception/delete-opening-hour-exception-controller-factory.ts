import { DeleteOpeningHourExceptionController } from "../../../../../presentation/controllers/http/opening-hour-exception/delete-opening-hour-exception-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { deleteOpeningHourExceptionSchema } from "../../../../../presentation/validation/schemas/opening-hour-exception/delete-opening-hour-exception-schema"
import { makeDeleteOpeningHourException } from "../../../usecases/opening-hour-exception/delete-opening-hour-exception-factory"

export const makeDeleteOpeningHourExceptionController = (): DeleteOpeningHourExceptionController => {
  return new DeleteOpeningHourExceptionController(makeDeleteOpeningHourException(), new SchemaValidator(deleteOpeningHourExceptionSchema))
}
