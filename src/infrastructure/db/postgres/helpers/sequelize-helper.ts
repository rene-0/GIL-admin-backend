import dotenv from "dotenv"
import { Dialect, Sequelize } from "sequelize"
dotenv.config()

export class SequelizeHelper {
  static instance: SequelizeHelper
  sequelize?: Sequelize

  private constructor(
    private readonly dialect: Dialect = "postgres",
    private readonly database = process.env.DATABASE_NAME,
    private readonly username = process.env.DATABASE_USERNAME,
    private readonly password = process.env.DATABASE_PASSWORD,
    private readonly host = process.env.DATABASE_HOST,
  ) {}

  /**
   * Connects to an sequelize database and creates an SequelizeHelper instance and returns it
   * @returns Returns the SequelizeHelper instance
   */
  static async connect(): Promise<SequelizeHelper> {
    if (SequelizeHelper.instance) {
      return this.instance
    }
    SequelizeHelper.instance = new SequelizeHelper()
    SequelizeHelper.instance.sequelize = new Sequelize({
      database: SequelizeHelper.instance.database,
      dialect: SequelizeHelper.instance.dialect,
      username: SequelizeHelper.instance.username,
      password: SequelizeHelper.instance.password,
      host: SequelizeHelper.instance.host,
      logging: false,
    })
    await SequelizeHelper.instance.sequelize.authenticate()
    console.log("Connected to the database!")
    console.log("  Database:", SequelizeHelper.instance.database)
    console.log("  Host:", SequelizeHelper.instance.host)
    return this.instance
  }
}
