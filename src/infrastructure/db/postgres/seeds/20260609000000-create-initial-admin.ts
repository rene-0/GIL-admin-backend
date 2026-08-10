import argon2 from "argon2"
import { QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    const PEPPER = process.env.PASSWORD_PEPPER ?? ""
    const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD ?? "admin123"
    const passwordHash = await argon2.hash(DEFAULT_ADMIN_PASSWORD, {
      secret: Buffer.from(PEPPER),
    })

    await queryInterface.bulkInsert("Admins", [
      {
        name: "Admin Principal",
        email: "admin@example.com",
        password: passwordHash,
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
