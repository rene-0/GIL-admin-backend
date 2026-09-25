import { GetConfiguration } from '../../data/use-cases/configuration/get-configuration'
import { UpdateConfiguration } from '../../data/use-cases/configuration/update-configuration'
import { ConfigurationRepository } from '../../infrastructure/db/postgres/repositories/configuration-repository'
import { GetConfigurationController } from '../../presentation/controllers/http/configuration/get-configuration-controller'
import { UpdateConfigurationController } from '../../presentation/controllers/http/configuration/update-configuration-controller'

export const composeConfigurationContext = () => {
  const repository = new ConfigurationRepository()
  return {
    get: new GetConfigurationController(new GetConfiguration(repository)),
    update: new UpdateConfigurationController(new UpdateConfiguration(repository)),
  }
}

