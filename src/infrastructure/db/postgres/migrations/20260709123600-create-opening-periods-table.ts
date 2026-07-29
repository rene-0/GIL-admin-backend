import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("OpeningPeriods", {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      openingHourId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "OpeningHours", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      start: {
        type: DataTypes.TIME,
        allowNull: true,
        defaultValue: null,
      },
      end: {
        type: DataTypes.TIME,
        allowNull: true,
        defaultValue: null,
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
    await queryInterface.dropTable("OpeningPeriods")
  },
}
