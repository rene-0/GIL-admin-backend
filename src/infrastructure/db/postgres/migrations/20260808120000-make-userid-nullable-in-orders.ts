import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.changeColumn("Orders", "userId", {
      type: DataTypes.BIGINT,
      allowNull: true,
      references: {
        model: "Users",
        key: "id",
      },
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.changeColumn("Orders", "userId", {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
    })
  },
}
