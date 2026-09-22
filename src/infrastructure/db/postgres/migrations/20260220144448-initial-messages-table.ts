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
        type: DataTypes.TEXT,
        allowNull: false,
      },
      transcription: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      transcriptionStatus: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      mediaUrl: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      mediaId: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      mediaMimeType: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      from: {
        type: DataTypes.STRING,
        allowNull: false,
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
      conversationId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: "Conversations",
          key: "id",
        },
      },
      sender: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      sentAt: {
        type: DataTypes.BIGINT,
        allowNull: false,
        defaultValue: Sequelize.literal("EXTRACT(EPOCH FROM NOW())::bigint"),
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
