import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("OrderProductsIngredients", {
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
      },
      ingredientId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: "Ingredients",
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
    await queryInterface.addConstraint("OrderProductsIngredients", {
      fields: ["orderProductId", "ingredientId"],
      type: "unique",
      name: "order_products_ingredients_unique",
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("OrderProductsIngredients")
  },
}
