import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("OrderProductConsumptions", {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      orderProductId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: "OrderProducts",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      stockItemId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: "StockItems",
          key: "id",
        },
        onDelete: "RESTRICT",
      },
      quantity: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
      },
    })
    await queryInterface.addConstraint("OrderProductConsumptions", {
      fields: ["orderProductId", "stockItemId"],
      type: "unique",
      name: "order_product_consumptions_unique",
    })
    await queryInterface.sequelize.query(`
      ALTER TABLE "OrderProductConsumptions"
        ADD CONSTRAINT order_product_consumptions_quantity_positive CHECK (quantity > 0)
    `)
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("OrderProductConsumptions")
  },
}
