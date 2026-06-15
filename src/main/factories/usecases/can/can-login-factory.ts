import { CanLogin } from "../../../../data/use-cases/can/can-login"
import { AdminRepository } from "../../../../infrastructure/db/postgres/repositories/admin-repository"

export const makeCanLogin = () => new CanLogin(new AdminRepository())
