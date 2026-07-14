import { UpdateConfigurationController } from "../../../../../presentation/controllers/http/configuration/update-configuration-controller"
import { SchemaValidator } from "../../../../../presentation/validation/schema-validator"
import { updateConfigurationSchema } from "../../../../../presentation/validation/schemas/update-configuration-schema"
import { makeUpdateConfiguration } from "../../../usecases/configuration/update-configuration-factory"

export const makeUpdateConfigurationController = (): UpdateConfigurationController => {
  return new UpdateConfigurationController(makeUpdateConfiguration(), new SchemaValidator(updateConfigurationSchema))
}
