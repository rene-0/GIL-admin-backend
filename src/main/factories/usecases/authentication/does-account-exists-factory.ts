import { DoesAccountExists } from "../../../../data/use-cases/does-account-exists"
import { AdminRepository } from "../../../../infrastructure/db/postgres/repositories/admin-repository"

export const makeDoesAccountExists = () => {
  return new DoesAccountExists(new AdminRepository())
}
