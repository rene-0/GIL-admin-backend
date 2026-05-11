import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Orders", "contactId", {
      type: DataTypes.BIGINT,
      autoIncrement: false,
      allowNull: true,
      references: {
        model: "Contacts",
        key: "id",
      },
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Orders", "contactId")
  },
}
