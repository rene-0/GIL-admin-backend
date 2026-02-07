import { Authentication } from "../../../../data/use-cases/authentication"
import { AdminRepository } from "../../../../infrastructure/db/postgres/repositories/admin-repository"

export const makeAuthentication = () => new Authentication(new AdminRepository())
