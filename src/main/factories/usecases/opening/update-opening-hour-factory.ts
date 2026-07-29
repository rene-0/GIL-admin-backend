import { UpdateOpeningHour } from "../../../../data/use-cases/opening-hours/update-opening-hour"
import { OpeningHourRepository } from "../../../../infrastructure/db/postgres/repositories/opening-hour-repository"

export const makeUpdateOpeningHour = () => new UpdateOpeningHour(new OpeningHourRepository())
