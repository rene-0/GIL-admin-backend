import { Configuration } from "../../../domain/models/entities/Configuration"
import { IGetConfiguration } from "../../../domain/use-cases/configuration/get-configuration"
import { GetConfigurationRepository } from "../../protocols/configuration/get-configuration-repository"

export class GetConfiguration implements IGetConfiguration {
  constructor(private readonly getConfigurationRepository: GetConfigurationRepository) {}

  async getConfiguration(): Promise<IGetConfiguration.Response> {
    const configuration = await this.getConfigurationRepository.getConfiguration()
    if (!configuration) {
      return null
    }

    return new Configuration(configuration.id, configuration.config, configuration.updatedAt)
  }
}
