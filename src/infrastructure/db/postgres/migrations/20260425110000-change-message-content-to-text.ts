import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.changeColumn("Messages", "content", {
      type: DataTypes.TEXT,
      allowNull: false,
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.changeColumn("Messages", "content", {
      type: DataTypes.STRING,
      allowNull: false,
    })
  },
}
