import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.changeColumn("Orders", "adminId", {
      type: DataTypes.BIGINT,
      allowNull: true,
      references: {
        model: "Admins",
        key: "id",
      },
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.changeColumn("Orders", "adminId", {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: "Admins",
        key: "id",
      },
    })
  },
}
