import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("OrderProductModifications", {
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
      ingredientId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: "Ingredients",
          key: "id",
        },
        onDelete: "RESTRICT",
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
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      quantityDelta: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
      },
      priceDelta: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
    })
    await queryInterface.addConstraint("OrderProductModifications", {
      fields: ["orderProductId", "ingredientId"],
      type: "unique",
      name: "order_product_modifications_unique",
    })
    await queryInterface.sequelize.query(`
      ALTER TABLE "OrderProductModifications"
        ADD CONSTRAINT order_product_modifications_quantity_positive CHECK (quantity > 0),
        ADD CONSTRAINT order_product_modifications_deltas CHECK (
          (type = 'add' AND "quantityDelta" > 0 AND "priceDelta" >= 0)
          OR (type = 'remove' AND quantity = 1 AND "quantityDelta" < 0 AND "priceDelta" <= 0)
        )
    `)
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("OrderProductModifications")
  },
}
