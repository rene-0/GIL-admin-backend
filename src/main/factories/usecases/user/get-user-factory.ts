import { GetUser } from "../../../../data/use-cases/user/get-user"
import { UserRepository } from "../../../../infrastructure/db/postgres/repositories/user-repository"

export const makeGetUser = () => new GetUser(new UserRepository())
