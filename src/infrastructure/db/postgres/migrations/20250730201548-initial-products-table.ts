import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("Products", {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      stockItemId: {
        type: DataTypes.BIGINT,
        allowNull: true,
        references: {
          model: "StockItems",
          key: "id",
        },
        onDelete: "RESTRICT",
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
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
    await queryInterface.sequelize.query(`
      ALTER TABLE "Products"
        ADD CONSTRAINT products_price_nonnegative CHECK (price >= 0),
        ADD CONSTRAINT products_stock_type CHECK (
          (type = 'simple' AND "stockItemId" IS NOT NULL)
          OR (type = 'composed' AND "stockItemId" IS NULL)
        )
    `)
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("Products")
  },
}
