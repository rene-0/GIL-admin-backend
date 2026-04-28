import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Messages", "sender", {
      type: DataTypes.ENUM("agent", "customer", "ai"),
      allowNull: false,
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Messages", "sender")
  },
}
