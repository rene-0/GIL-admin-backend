import { GetOpeningHours } from "../../../../data/use-cases/opening-hours/get-opening-hours"
import { OpeningHourRepository } from "../../../../infrastructure/db/postgres/repositories/opening-hour-repository"

export const makeGetOpeningHours = () => new GetOpeningHours(new OpeningHourRepository())
