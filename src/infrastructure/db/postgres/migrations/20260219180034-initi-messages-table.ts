import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("Messages", {
      id: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
      },
      content: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      from: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      contactId: {
        type: DataTypes.BIGINT,
        autoIncrement: false,
        allowNull: false,
        references: {
          model: "Contacts", // nome da tabela, não o nome do modelo
          key: "id",
        },
      },
      adminId: {
        type: DataTypes.BIGINT,
        autoIncrement: false,
        allowNull: true,
        references: {
          model: "Admins", // nome da tabela, não o nome do modelo
          key: "id",
        },
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("Messages")
  },
}
