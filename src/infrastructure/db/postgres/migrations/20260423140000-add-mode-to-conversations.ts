import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Conversations", "mode", {
      type: DataTypes.ENUM("ai", "agent"),
      allowNull: false,
      defaultValue: "agent",
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Conversations", "mode")
  },
}
