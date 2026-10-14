import { DataTypes, QueryInterface, Sequelize } from 'sequelize'

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable('ProductIngredients', {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      productId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: 'Products',
          key: 'id',
        },
      },
      ingredientId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: 'Ingredients',
          key: 'id',
        },
      },
      stockItemId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: 'StockItems',
          key: 'id',
        },
        onDelete: 'RESTRICT',
      },
      quantity: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
      },
      canAdd: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      canRemove: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      additionalQuantity: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
        defaultValue: 0,
      },
      additionalPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      removalDiscount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    })
    await queryInterface.addConstraint('ProductIngredients', {
      fields: ['productId', 'ingredientId'],
      type: 'unique',
      name: 'product_ingredients_unique',
    })
    await queryInterface.sequelize.query(`
      ALTER TABLE "ProductIngredients"
        ADD CONSTRAINT product_ingredients_quantity_nonnegative CHECK (quantity >= 0),
        ADD CONSTRAINT product_ingredients_additional_quantity_nonnegative CHECK ("additionalQuantity" >= 0),
        ADD CONSTRAINT product_ingredients_additional_price_nonnegative CHECK ("additionalPrice" >= 0),
        ADD CONSTRAINT product_ingredients_removal_discount_nonnegative CHECK ("removalDiscount" >= 0),
        ADD CONSTRAINT product_ingredients_addition_quantity CHECK (NOT "canAdd" OR "additionalQuantity" > 0),
        ADD CONSTRAINT product_ingredients_optional CHECK (quantity > 0 OR ("canAdd" AND NOT "canRemove")),
        ADD CONSTRAINT product_ingredients_removal_quantity CHECK (NOT "canRemove" OR quantity > 0)
    `)
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable('ProductIngredients')
  },
}
