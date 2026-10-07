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
        allowNull: false,
        references: {
          model: "Orders", // nome da tabela, não o nome do modelo
          key: "id",
        },
      },
      productId: {
        type: DataTypes.BIGINT,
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
      pricePaid: {
        type: DataTypes.DECIMAL(12, 2),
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
    await queryInterface.sequelize.query(`
      ALTER TABLE "OrderProducts"
        ADD CONSTRAINT order_products_quantity_positive CHECK (quantity > 0),
        ADD CONSTRAINT order_products_price_paid_nonnegative CHECK ("pricePaid" >= 0)
    `)
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("OrderProducts")
  },
}
