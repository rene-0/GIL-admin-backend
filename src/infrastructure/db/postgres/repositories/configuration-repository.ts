import { QueryTypes } from "sequelize"
import { GetConfigurationRepository } from "../../../../data/protocols/configuration/get-configuration-repository"
import { UpdateConfigurationRepository } from "../../../../data/protocols/configuration/update-configuration-repository"
import { RedisClient } from "../helpers/redis"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class ConfigurationRepository implements GetConfigurationRepository, UpdateConfigurationRepository {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  private readonly cacheKey = "app:configuration"

  async getConfiguration(): Promise<GetConfigurationRepository.Response | null> {
    await RedisClient.createInstance()
    const cached = await RedisClient.getInstance().client.get(this.cacheKey)
    if (cached) {
      const parsed = JSON.parse(cached)
      return parsed
    }

    const configuration = await this.sequelize.query<GetConfigurationRepository.Response>(
      `
      select id, config, "updatedAt"
      from "Configurations"
      order by "updatedAt" desc
      limit 1
    `,
      {
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    if (configuration) {
      await RedisClient.getInstance().client.set(this.cacheKey, JSON.stringify(configuration))
    }

    return configuration
  }

  async updateConfiguration(request: UpdateConfigurationRepository.Request): Promise<UpdateConfigurationRepository.Response> {
    await RedisClient.createInstance() // Redis in postgres repository, refactor to use a service layer for caching
    const configuration = await this.sequelize.query<UpdateConfigurationRepository.Response>(
      `
      UPDATE "Configurations"
      SET config = :config, "updatedAt" = NOW()
      RETURNING id, config, "updatedAt"
    `,
      {
        replacements: {
          config: JSON.stringify(request),
        },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    if (configuration) {
      await RedisClient.getInstance().client.set(this.cacheKey, JSON.stringify(configuration))
    }

    return configuration as UpdateConfigurationRepository.Response
  }
}
