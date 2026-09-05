import { QueryTypes } from "sequelize"
import { CreateOpeningHourExceptionRepository } from "../../../../data/protocols/opening-hour-exception/create-opening-hour-exception-repository"
import { DeleteOpeningHourExceptionRepository } from "../../../../data/protocols/opening-hour-exception/delete-opening-hour-exception-repository"
import { FindOpeningHourExceptionByIdRepository } from "../../../../data/protocols/opening-hour-exception/find-opening-hour-exception-by-id-repository"
import { FindOpeningHourExceptionsByDateRepository } from "../../../../data/protocols/opening-hour-exception/find-opening-hour-exceptions-by-date-repository"
import { GetOpeningHourExceptionsRepository } from "../../../../data/protocols/opening-hour-exception/get-opening-hour-exceptions-repository"
import { UpdateOpeningHourExceptionRepository } from "../../../../data/protocols/opening-hour-exception/update-opening-hour-exception-repository"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class OpeningHourExceptionRepository
  implements
    GetOpeningHourExceptionsRepository,
    CreateOpeningHourExceptionRepository,
    FindOpeningHourExceptionByIdRepository,
    DeleteOpeningHourExceptionRepository,
    UpdateOpeningHourExceptionRepository,
    FindOpeningHourExceptionsByDateRepository
{
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}
  async findOpeningHourExceptionsByDate(
    request: FindOpeningHourExceptionsByDateRepository.Request,
  ): Promise<FindOpeningHourExceptionsByDateRepository.Response> {
    const openingHourExceptions = await this.sequelize.query<GetOpeningHourExceptionsRepository.Query>(
      `
        SELECT 
          ohe.id,
          ohe."startDate",
          ohe."endDate",
          ohe.type,
          ohe.reason,
          ohe."createdAt",
          ohe."updatedAt",
          ohep.id as "exceptionPeriods.id",
          ohep."start" as "exceptionPeriods.start",
          ohep."end" as "exceptionPeriods.end",
          ohep."createdAt" as "exceptionPeriods.createdAt",
          ohep."updatedAt" as "exceptionPeriods.updatedAt",
          ohep."openingHourExceptionId" as "exceptionPeriods.openingHourExceptionId"
        FROM "OpeningHourExceptions" ohe
        INNER JOIN "OpeningHourExceptionPeriods" ohep ON (ohe.id = ohep."openingHourExceptionId")
        WHERE :date BETWEEN ohe."startDate" AND ohe."endDate" AND :time BETWEEN ohep."start" AND ohep."end"
      `,
      {
        type: QueryTypes.SELECT,
        nest: true,
        replacements: {
          date: request.date,
          time: request.time,
        },
      },
    )

    if (openingHourExceptions.length <= 0) {
      return []
    }

    const openingHourExceptionsMap = new Map<number, GetOpeningHourExceptionsRepository.Response[0]>()

    for (const openingHourException of openingHourExceptions) {
      if (!openingHourExceptionsMap.has(openingHourException.id)) {
        openingHourExceptionsMap.set(openingHourException.id, {
          id: openingHourException.id,
          startDate: openingHourException.startDate,
          endDate: openingHourException.endDate,
          type: openingHourException.type,
          reason: openingHourException.reason,
          createdAt: openingHourException.createdAt,
          updatedAt: openingHourException.updatedAt,
          exceptionPeriods: [],
        })
      }
      openingHourExceptionsMap.get(openingHourException.id)!.exceptionPeriods.push({
        id: openingHourException.exceptionPeriods.id,
        start: openingHourException.exceptionPeriods.start,
        end: openingHourException.exceptionPeriods.end,
        createdAt: openingHourException.exceptionPeriods.createdAt,
        updatedAt: openingHourException.exceptionPeriods.updatedAt,
        openingHourExceptionId: openingHourException.exceptionPeriods.openingHourExceptionId,
      })
    }

    return Array.from(openingHourExceptionsMap.values())
  }

  async updateOpeningHourException(request: UpdateOpeningHourExceptionRepository.Request): Promise<UpdateOpeningHourExceptionRepository.Response> {
    const transaction = await this.sequelize.transaction()
    try {
      const updatedOpeningHourException = await this.sequelize.query<{ id: number }>(
        `
        UPDATE "OpeningHourExceptions"
        SET
          "startDate" = :startDate,
          "endDate" = :endDate,
          type = :type,
          reason = :reason,
          "updatedAt" = NOW()
        WHERE id = :id
        RETURNING id
      `,
        {
          type: QueryTypes.SELECT,
          plain: true,
          replacements: {
            id: request.id,
            startDate: request.startDate,
            endDate: request.endDate,
            type: request.type,
            reason: request.reason,
          },
          transaction,
        },
      )

      if (!updatedOpeningHourException) {
        throw new Error("Failed to update OpeningHourException")
      }

      await this.sequelize.query(`DELETE FROM "OpeningHourExceptionPeriods" WHERE "openingHourExceptionId" = :id`, {
        type: QueryTypes.DELETE,
        replacements: {
          id: request.id,
        },
        transaction,
      })

      for (const period of request.exceptionPeriods) {
        await this.sequelize.query(
          `
          INSERT INTO "OpeningHourExceptionPeriods" ("openingHourExceptionId", "start", "end", "createdAt", "updatedAt")
          VALUES (:openingHourExceptionId, :start, :end, NOW(), NOW())
        `,
          {
            type: QueryTypes.INSERT,
            replacements: {
              openingHourExceptionId: updatedOpeningHourException.id,
              start: period.start,
              end: period.end,
            },
            transaction,
          },
        )
      }

      await transaction.commit()
      return updatedOpeningHourException
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async deleteOpeningHourException(request: DeleteOpeningHourExceptionRepository.Request): Promise<DeleteOpeningHourExceptionRepository.Response> {
    const transaction = await this.sequelize.transaction()
    try {
      await this.sequelize.query(`DELETE FROM "OpeningHourExceptionPeriods" WHERE "openingHourExceptionId" = :id`, {
        type: QueryTypes.DELETE,
        replacements: {
          id: request.id,
        },
        transaction,
      })

      await this.sequelize.query(`DELETE FROM "OpeningHourExceptions" WHERE id = :id`, {
        type: QueryTypes.DELETE,
        replacements: {
          id: request.id,
        },
        transaction,
      })

      await transaction.commit()
      return true
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async findOpeningHourExceptionById(id: number): Promise<FindOpeningHourExceptionByIdRepository.Response | null> {
    const openingHourExceptions = await this.sequelize.query<FindOpeningHourExceptionByIdRepository.Query>(
      `
        SELECT 
          ohe.id,
          ohe."startDate",
          ohe."endDate",
          ohe.type,
          ohe.reason,
          ohe."createdAt",
          ohe."updatedAt",
          ohep.id as "exceptionPeriods.id",
          ohep."start" as "exceptionPeriods.start",
          ohep."end" as "exceptionPeriods.end",
          ohep."createdAt" as "exceptionPeriods.createdAt",
          ohep."updatedAt" as "exceptionPeriods.updatedAt",
          ohep."openingHourExceptionId" as "exceptionPeriods.openingHourExceptionId"
        FROM "OpeningHourExceptions" ohe
        INNER JOIN "OpeningHourExceptionPeriods" ohep ON (ohe.id = ohep."openingHourExceptionId")
        WHERE ohe.id = :id
      `,
      {
        type: QueryTypes.SELECT,
        nest: true,
        replacements: {
          id,
        },
      },
    )

    if (!openingHourExceptions[0]) {
      return null
    }

    const openingHourExceptionsMap = openingHourExceptions[0]

    return {
      id: openingHourExceptionsMap.id,
      startDate: openingHourExceptionsMap.startDate,
      endDate: openingHourExceptionsMap.endDate,
      type: openingHourExceptionsMap.type,
      reason: openingHourExceptionsMap.reason,
      createdAt: openingHourExceptionsMap.createdAt,
      updatedAt: openingHourExceptionsMap.updatedAt,
      exceptionPeriods: openingHourExceptions.map((openingHourException) => ({
        id: openingHourException.exceptionPeriods.id,
        start: openingHourException.exceptionPeriods.start,
        end: openingHourException.exceptionPeriods.end,
        createdAt: openingHourException.exceptionPeriods.createdAt,
        updatedAt: openingHourException.exceptionPeriods.updatedAt,
        openingHourExceptionId: openingHourException.exceptionPeriods.openingHourExceptionId,
      })),
    }
  }

  async createOpeningHourException({
    startDate,
    endDate,
    type,
    reason,
    exceptionPeriods,
  }: CreateOpeningHourExceptionRepository.Request): Promise<CreateOpeningHourExceptionRepository.Response> {
    const transaction = await this.sequelize.transaction()
    try {
      const createdOpeningHourException = await this.sequelize.query<{ id: number }>(
        `
        INSERT INTO "OpeningHourExceptions" ("startDate", "endDate", type, reason, "createdAt", "updatedAt")
        VALUES (:startDate, :endDate, :type, :reason, NOW(), NOW())
        RETURNING id
      `,
        {
          type: QueryTypes.SELECT,
          plain: true,
          replacements: {
            startDate: startDate,
            endDate: endDate,
            type: type,
            reason: reason,
          },
          transaction,
        },
      )

      if (!createdOpeningHourException) {
        throw new Error("Failed to create OpeningHourException")
      }

      for (const period of exceptionPeriods) {
        await this.sequelize.query(
          `
          INSERT INTO "OpeningHourExceptionPeriods" ("openingHourExceptionId", "start", "end", "createdAt", "updatedAt")
          VALUES (:openingHourExceptionId, :start, :end, NOW(), NOW())
        `,
          {
            type: QueryTypes.INSERT,
            replacements: {
              openingHourExceptionId: createdOpeningHourException.id,
              start: period.start,
              end: period.end,
            },
            transaction,
          },
        )
      }

      await transaction.commit()
      return createdOpeningHourException
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async getOpeningHourExceptions(): Promise<GetOpeningHourExceptionsRepository.Response> {
    const openingHourExceptions = await this.sequelize.query<GetOpeningHourExceptionsRepository.Query>(
      `
        SELECT 
          ohe.id,
          ohe."startDate",
          ohe."endDate",
          ohe.type,
          ohe.reason,
          ohe."createdAt",
          ohe."updatedAt",
          ohep.id as "exceptionPeriods.id",
          ohep."start" as "exceptionPeriods.start",
          ohep."end" as "exceptionPeriods.end",
          ohep."createdAt" as "exceptionPeriods.createdAt",
          ohep."updatedAt" as "exceptionPeriods.updatedAt",
          ohep."openingHourExceptionId" as "exceptionPeriods.openingHourExceptionId"
        FROM "OpeningHourExceptions" ohe
        INNER JOIN "OpeningHourExceptionPeriods" ohep ON (ohe.id = ohep."openingHourExceptionId")
      `,
      {
        type: QueryTypes.SELECT,
        nest: true,
      },
    )

    const openingHourExceptionsMap = new Map<number, GetOpeningHourExceptionsRepository.Response[0]>()

    for (const openingHourException of openingHourExceptions) {
      if (!openingHourExceptionsMap.has(openingHourException.id)) {
        openingHourExceptionsMap.set(openingHourException.id, {
          id: openingHourException.id,
          startDate: openingHourException.startDate,
          endDate: openingHourException.endDate,
          type: openingHourException.type,
          reason: openingHourException.reason,
          createdAt: openingHourException.createdAt,
          updatedAt: openingHourException.updatedAt,
          exceptionPeriods: [],
        })
      }
      openingHourExceptionsMap.get(openingHourException.id)!.exceptionPeriods.push({
        id: openingHourException.exceptionPeriods.id,
        start: openingHourException.exceptionPeriods.start,
        end: openingHourException.exceptionPeriods.end,
        createdAt: openingHourException.exceptionPeriods.createdAt,
        updatedAt: openingHourException.exceptionPeriods.updatedAt,
        openingHourExceptionId: openingHourException.exceptionPeriods.openingHourExceptionId,
      })
    }

    return Array.from(openingHourExceptionsMap.values())
  }
}
