import { RefreshToken } from "../../../../data/use-cases/refresh-token"
import { AdminRepository } from "../../../../infrastructure/db/postgres/repositories/admin-repository"

export const makeRefreshToken = () => new RefreshToken(new AdminRepository())
