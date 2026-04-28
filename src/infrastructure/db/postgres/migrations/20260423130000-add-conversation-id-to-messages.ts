import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Messages", "conversationId", {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: "Conversations",
        key: "id",
      },
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Messages", "conversationId")
  },
}
