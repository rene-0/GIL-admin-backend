import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("Conversations", {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      contactId: {
        type: DataTypes.BIGINT,
        autoIncrement: false,
        allowNull: false,
        references: {
          model: "Contacts",
          key: "id",
        },
      },
      adminId: {
        type: DataTypes.BIGINT,
        autoIncrement: false,
        allowNull: true,
        references: {
          model: "Admins",
          key: "id",
        },
      },
      mode: {
        type: DataTypes.ENUM("ia", "agent"),
        allowNull: false,
        defaultValue: "agent",
      },
      status: {
        type: DataTypes.ENUM("open", "closed"),
        allowNull: false,
        defaultValue: "open",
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
    await queryInterface.dropTable("Conversations")
  },
}
