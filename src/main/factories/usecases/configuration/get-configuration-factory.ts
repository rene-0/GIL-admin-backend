import { GetConfiguration } from "../../../../data/use-cases/configuration/get-configuration"
import { ConfigurationRepository } from "../../../../infrastructure/db/postgres/repositories/configuration-repository"

export const makeGetConfiguration = (): GetConfiguration => {
  return new GetConfiguration(new ConfigurationRepository())
}
