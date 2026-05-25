import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Messages", "sentAt", {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: Sequelize.literal("EXTRACT(EPOCH FROM NOW())::bigint"),
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Messages", "sentAt")
  },
}
