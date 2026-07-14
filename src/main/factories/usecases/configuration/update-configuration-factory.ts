import { UpdateConfiguration } from "../../../../data/use-cases/configuration/update-configuration"
import { ConfigurationRepository } from "../../../../infrastructure/db/postgres/repositories/configuration-repository"

export const makeUpdateConfiguration = (): UpdateConfiguration => {
  return new UpdateConfiguration(new ConfigurationRepository())
}
