import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("OrderProducts", {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      orderId: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        allowNull: false,
        references: {
          model: "Orders", // nome da tabela, não o nome do modelo
          key: "id",
        },
      },
      productId: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        allowNull: false,
        references: {
          model: "Products", // nome da tabela, não o nome do modelo
          key: "id",
        },
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      paidPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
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
    await queryInterface.dropTable("OrderProducts")
  },
}
