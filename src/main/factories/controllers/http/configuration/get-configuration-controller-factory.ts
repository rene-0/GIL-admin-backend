import { GetConfigurationController } from "../../../../../presentation/controllers/http/configuration/get-configuration-controller"
import { makeGetConfiguration } from "../../../usecases/configuration/get-configuration-factory"

export const makeGetConfigurationController = (): GetConfigurationController => {
  return new GetConfigurationController(makeGetConfiguration())
}
