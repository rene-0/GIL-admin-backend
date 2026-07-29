import { UpdateOpeningHourController } from "../../../../../presentation/controllers/http/opening-hour/update-opening-hour-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { updateOpeningHourSchema } from "../../../../../presentation/validation/schemas/opening-hour/update-opening-hour"
import { makeCanUpdateOpeningHours } from "../../../usecases/can/can-update-opening-hours-factory"
import { makeUpdateOpeningHour } from "../../../usecases/opening/update-opening-hour-factory"

export const makeUpdateOpeningHourController = (): UpdateOpeningHourController => {
  return new UpdateOpeningHourController(makeUpdateOpeningHour(), makeCanUpdateOpeningHours(), new SchemaValidator(updateOpeningHourSchema))
}
