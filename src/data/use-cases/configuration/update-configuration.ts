import { Configuration } from "../../../domain/models/entities/Configuration"
import { IUpdateConfiguration } from "../../../domain/use-cases/configuration/update-configuration"
import { UpdateConfigurationRepository } from "../../protocols/configuration/update-configuration-repository"

export class UpdateConfiguration implements IUpdateConfiguration {
  constructor(private readonly updateConfigurationRepository: UpdateConfigurationRepository) {}

  async updateConfiguration(request: IUpdateConfiguration.Request): Promise<IUpdateConfiguration.Response> {
    const configuration = await this.updateConfigurationRepository.updateConfiguration(request)
    return new Configuration(configuration.id, configuration.config, configuration.updatedAt)
  }
}
