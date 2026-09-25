import { QueryTypes } from 'sequelize'
import { CreateOpeningHourRepository } from '../../../../data/protocols/opening-hour/create-opening-hour-repository'
import { DeleteOpeningHourRepository } from '../../../../data/protocols/opening-hour/delete-opening-hour-repository'
import { FindOpeningHourByIdRepository } from '../../../../data/protocols/opening-hour/find-opening-hour-by-id-repository copy'
import { FindOpeningHourByNameRepository } from '../../../../data/protocols/opening-hour/find-opening-hour-by-name-repository'
import { GetOpeningHoursRepository } from '../../../../data/protocols/opening-hour/get-opening-hours-repository'
import { UpdateOpeningHourRepository } from '../../../../data/protocols/opening-hour/update-opening-hour-repository'
import { SequelizeHelper } from '../helpers/sequelize-helper'

export class OpeningHourRepository
  implements
    CreateOpeningHourRepository,
    FindOpeningHourByNameRepository,
    UpdateOpeningHourRepository,
    DeleteOpeningHourRepository,
    GetOpeningHoursRepository,
    FindOpeningHourByIdRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async createOpeningHour(request: CreateOpeningHourRepository.Request): Promise<CreateOpeningHourRepository.Response | null> {
    const openingHour = await this.sequelize.query<CreateOpeningHourRepository.Response>(
      `
      insert into "OpeningHours" (name, enabled, "createdAt", "updatedAt")
      values (:name, coalesce(:enabled, true), NOW(), NOW())
      returning id, name, enabled, "createdAt", "updatedAt"
    `,
      {
        replacements: {
          name: request.name,
          enabled: request.enabled,
        },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    return openingHour
  }

  async findOpeningHourByName(name: string): Promise<FindOpeningHourByNameRepository.Response | null> {
    const openingHour = await this.sequelize.query<FindOpeningHourByNameRepository.Response>(
      `
      select id, name, enabled, "createdAt", "updatedAt"
      from "OpeningHours"
      where lower(name) = lower(:name)
    `,
      {
        replacements: { name },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    return openingHour
  }

  async updateOpeningHour(request: UpdateOpeningHourRepository.Request): Promise<UpdateOpeningHourRepository.Response | null> {
    const transaction = await this.sequelize.transaction()
    try {
      const openingHour = await this.sequelize.query<UpdateOpeningHourRepository.Response>(
        `
        update "OpeningHours"
        set enabled = coalesce(:enabled, enabled), "updatedAt" = NOW()
        where id = :id
        returning id
      `,
        {
          replacements: { id: request.id, enabled: request.enabled },
          type: QueryTypes.SELECT,
          plain: true,
          transaction,
        },
      )

      await this.sequelize.query('DELETE FROM "OpeningPeriods" WHERE "openingHourId" = :id', {
        replacements: { id: request.id },
        type: QueryTypes.DELETE,
        transaction,
      })

      for (const period of request.openingPeriods) {
        await this.sequelize.query(
          `
              insert into "OpeningPeriods" ("openingHourId", start, "end", "createdAt", "updatedAt")
              values (:openingHourId, :start, :end, NOW(), NOW())
            `,
          {
            replacements: { openingHourId: request.id, start: period.start, end: period.end },
            type: QueryTypes.INSERT,
            transaction,
          },
        )
      }

      transaction.commit()
      return openingHour
    } catch (error) {
      transaction.rollback()
      throw error
    }
  }

  async deleteOpeningHour(request: DeleteOpeningHourRepository.Request): Promise<boolean> {
    const res = await this.sequelize.query(`delete from "OpeningHours" where id = :id`, {
      replacements: { id: request.id },
      type: QueryTypes.DELETE,
    })

    return Array.isArray(res) && res[1] > 0
  }

  async getOpeningHours(): Promise<GetOpeningHoursRepository.Response[]> {
    const openingHours = await this.sequelize.query<GetOpeningHoursRepository.Query.Response>(
      `select
        oh.id,
        oh.name,
        oh.enabled,
        oh."createdAt",
        oh."updatedAt",
        op.id as "period.id",
        op."openingHourId" as "period.openingHourId",
        op.start as "period.start",
        op.end as "period.end",
        op."createdAt" as "period.createdAt",
        op."updatedAt" as "period.updatedAt"
      from "OpeningHours" oh
      inner join "OpeningPeriods" op on oh.id = op."openingHourId"
      order by oh.id, op.start
    `,
      {
        type: QueryTypes.SELECT,
        nest: true,
      },
    )

    const openingHoursMap = new Map<number, GetOpeningHoursRepository.Response>()

    for (const openingHour of openingHours) {
      if (!openingHoursMap.has(openingHour.id)) {
        openingHoursMap.set(openingHour.id, {
          id: openingHour.id,
          name: openingHour.name,
          enabled: openingHour.enabled,
          createdAt: openingHour.createdAt,
          updatedAt: openingHour.updatedAt,
          openingPeriods: [],
        })
      }

      const openingHourEntry = openingHoursMap.get(openingHour.id)!
      openingHourEntry.openingPeriods.push({
        id: openingHour.period.id,
        openingHourId: openingHour.period.openingHourId,
        start: openingHour.period.start,
        end: openingHour.period.end,
        createdAt: openingHour.period.createdAt,
        updatedAt: openingHour.period.updatedAt,
      })
    }

    return Array.from(openingHoursMap.values())
  }

  async findOpeningHourById(id: number): Promise<FindOpeningHourByIdRepository.Response | null> {
    const openingHours = await this.sequelize.query<FindOpeningHourByIdRepository.Query>(
      `
      select
        oh.id,
        oh.name,
        oh.enabled,
        oh."createdAt",
        oh."updatedAt",
        op.id as "openingPeriods.id",
        op."openingHourId" as "openingPeriods.openingHourId",
        op.start as "openingPeriods.start",
        op.end as "openingPeriods.end",
        op."createdAt" as "openingPeriods.createdAt",
        op."updatedAt" as "openingPeriods.updatedAt"
      from "OpeningHours" oh
      inner join "OpeningPeriods" op on oh.id = op."openingHourId"
      where oh.id = :id
    `,
      {
        replacements: { id },
        type: QueryTypes.SELECT,
        nest: true,
      },
    )

    if (!openingHours) {
      return null
    }

    if (!Array.isArray(openingHours)) {
      return null
    }

    const openingHour = openingHours[0]

    if (!openingHour) {
      return null
    }

    return {
      id: openingHour.id,
      name: openingHour.name,
      enabled: openingHour.enabled,
      createdAt: openingHour.createdAt,
      updatedAt: openingHour.updatedAt,
      openingPeriods: openingHours.map((openingHour) => ({
        id: openingHour.openingPeriods.id,
        openingHourId: openingHour.openingPeriods.openingHourId,
        start: openingHour.openingPeriods.start,
        end: openingHour.openingPeriods.end,
        createdAt: openingHour.openingPeriods.createdAt,
        updatedAt: openingHour.openingPeriods.updatedAt,
      })),
    }
  }
}
