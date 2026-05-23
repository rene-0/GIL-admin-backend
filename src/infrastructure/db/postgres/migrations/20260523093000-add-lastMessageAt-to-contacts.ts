import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Contacts", "lastMessageAt", {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Contacts", "lastMessageAt")
  },
}
