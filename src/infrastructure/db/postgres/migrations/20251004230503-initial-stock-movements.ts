import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("StockMovements", {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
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
      adminId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: "Admins",
          key: "id",
        },
        onDelete: "RESTRICT",
      },
      orderProductConsumptionId: {
        type: DataTypes.BIGINT,
        allowNull: true,
        references: {
          model: "OrderProductConsumptions",
          key: "id",
        },
        onDelete: "RESTRICT",
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      quantity: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    })
    await queryInterface.addConstraint("StockMovements", {
      fields: ["orderProductConsumptionId", "type"],
      type: "unique",
      name: "stock_movements_consumption_type_unique",
    })
    await queryInterface.addIndex("StockMovements", ["stockItemId", "id"], {
      name: "stock_movements_item",
    })
    await queryInterface.sequelize.query(`
      ALTER TABLE "StockMovements"
        ADD CONSTRAINT stock_movements_quantity_nonzero CHECK (quantity <> 0),
        ADD CONSTRAINT stock_movements_type_quantity CHECK (
          (type IN ('sale', 'loss') AND quantity < 0)
          OR (type IN ('entry', 'reversal') AND quantity > 0)
          OR type = 'adjustment'
        ),
        ADD CONSTRAINT stock_movements_consumption_reference CHECK (
          (type IN ('sale', 'reversal')) = ("orderProductConsumptionId" IS NOT NULL)
        )
    `)
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("StockMovements")
  },
}
