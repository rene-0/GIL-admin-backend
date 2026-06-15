import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Admins", "failedAttempts", {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Admins", "failedAttempts")
  },
}
