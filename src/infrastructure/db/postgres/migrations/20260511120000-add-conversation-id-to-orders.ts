import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Orders", "conversationId", {
      type: DataTypes.BIGINT,
      autoIncrement: false,
      allowNull: true,
      references: {
        model: "Conversations",
        key: "id",
      },
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Orders", "conversationId")
  },
}
