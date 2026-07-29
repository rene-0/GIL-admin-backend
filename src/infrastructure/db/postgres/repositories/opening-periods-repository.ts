import { QueryTypes } from "sequelize"
import { CreateOpeningPeriodRepository } from "../../../../data/protocols/opening-hour/create-opening-period-repository"
import { DeleteOpeningPeriodRepository } from "../../../../data/protocols/opening-hour/delete-opening-period-repository"
import { FindOpeningPeriodByIdRepository } from "../../../../data/protocols/opening-hour/find-opening-period-by-id-repository"
import { FindByOpeningHourIdRepository } from "../../../../data/protocols/opening-hour/find-periods-by-opening-hour-repository"
import { GetOpeningPeriodsRepository } from "../../../../data/protocols/opening-hour/get-opening-periods-repository"
import { UpdateOpeningPeriodRepository } from "../../../../data/protocols/opening-hour/update-opening-period-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class OpeningPeriodsRepository
  implements
    CreateOpeningPeriodRepository,
    FindByOpeningHourIdRepository,
    FindOpeningPeriodByIdRepository,
    GetOpeningPeriodsRepository,
    UpdateOpeningPeriodRepository,
    DeleteOpeningPeriodRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async createOpeningPeriod(request: CreateOpeningPeriodRepository.Request): Promise<CreateOpeningPeriodRepository.Response | null> {
    const openingPeriod = await this.sequelize.query<CreateOpeningPeriodRepository.Response>(
      `
      insert into "OpeningPeriods" (id, "openingHourId", start, "end", "createdAt", "updatedAt")
      values (:id, :openingHourId, :start, :end, NOW(), NOW())
      returning id, "openingHourId" as "openingHourId", start, "end", "createdAt", "updatedAt"
    `,
      {
        replacements: { id: request.id, openingHourId: request.openingHourId, start: request.start, end: request.end },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    return openingPeriod
  }

  async findByOpeningHourId(openingHourId: number): Promise<FindByOpeningHourIdRepository.Response[]> {
    const rows = await this.sequelize.query<FindByOpeningHourIdRepository.Response>(
      `
      select id, "openingHourId" as "openingHourId", start, "end"
      from "OpeningPeriods"
      where "openingHourId" = :openingHourId
      order by start
    `,
      {
        replacements: { openingHourId },
        type: QueryTypes.SELECT,
      },
    )

    return rows
  }

  async getOpeningPeriods(request: GetOpeningPeriodsRepository.Request): Promise<GetOpeningPeriodsRepository.Response[]> {
    const filterSql = request.openingHourId ? `where "openingHourId" = :openingHourId` : ""
    const rows = await this.sequelize.query<GetOpeningPeriodsRepository.Response>(
      `
      select id, "openingHourId" as "openingHourId", start, "end", "createdAt", "updatedAt"
      from "OpeningPeriods"
      ${filterSql}
      order by "openingHourId", start
    `,
      {
        replacements: { openingHourId: request.openingHourId },
        type: QueryTypes.SELECT,
      },
    )

    return rows
  }

  async findById(id: string): Promise<FindOpeningPeriodByIdRepository.Response | null> {
    const openingPeriod = await this.sequelize.query<FindOpeningPeriodByIdRepository.Response>(
      `
      select id, "openingHourId" as "openingHourId", start, "end"
      from "OpeningPeriods"
      where id = :id
    `,
      {
        replacements: { id },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    return openingPeriod
  }

  async updateOpeningPeriod(request: UpdateOpeningPeriodRepository.Request): Promise<UpdateOpeningPeriodRepository.Response | null> {
    const openingPeriod = await this.sequelize.query<UpdateOpeningPeriodRepository.Response>(
      `
      update "OpeningPeriods"
      set start = coalesce(:start, start), "end" = coalesce(:end, "end"), "updatedAt" = NOW()
      where id = :id
      returning id, "openingHourId" as "openingHourId", start, "end", "createdAt", "updatedAt"
    `,
      {
        replacements: { id: request.id, start: request.start, end: request.end },
        type: QueryTypes.SELECT,
        plain: true,
      },
    )

    return openingPeriod
  }

  async deleteOpeningPeriod(request: DeleteOpeningPeriodRepository.Request): Promise<boolean> {
    const res = await this.sequelize.query(`delete from "OpeningPeriods" where id = :id`, {
      replacements: { id: request.id },
      type: QueryTypes.DELETE,
    })

    return Array.isArray(res) && res[1] > 0
  }
}
