import { hash } from "argon2"
import { QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    const PEPPER = process.env.PASSWORD_PEPPER ?? ""
    const password = await hash(PEPPER + process.env.DEFAULT_ADMIN_PASSWORD)

    await queryInterface.bulkInsert("Admins", [
      {
        name: "Admin Principal",
        email: "admin@example.com",
        password: password,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ])
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.bulkDelete("Admins", {
      email: "admin@example.com",
    })
  },
}
