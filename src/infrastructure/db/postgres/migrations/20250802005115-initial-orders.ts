import { DataTypes, QueryInterface, Sequelize } from 'sequelize'

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable('Orders', {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('canceled', 'pending', 'accepted', 'done'),
        allowNull: false,
      },
      userId: {
        type: DataTypes.BIGINT,
        autoIncrement: false,
        allowNull: true,
        references: {
          model: 'Users', // nome da tabela, não o nome do modelo
          key: 'id',
        },
      },
      adminId: {
        type: DataTypes.BIGINT,
        autoIncrement: false,
        allowNull: true,
        references: {
          model: 'Admins',
          key: 'id',
        },
      },
      paymentType: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      deliveryType: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      deliveryFee: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },
      returnToStock: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: null,
      },
      address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      conversationId: {
        type: DataTypes.BIGINT,
        autoIncrement: false,
        allowNull: true,
        references: {
          model: 'Conversations',
          key: 'id',
        },
      },
      contactId: {
        type: DataTypes.BIGINT,
        autoIncrement: false,
        allowNull: true,
        references: {
          model: 'Contacts',
          key: 'id',
        },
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
    await queryInterface.sequelize.query(`
      ALTER TABLE "Orders"
        ADD CONSTRAINT orders_delivery_fee_nonnegative CHECK ("deliveryFee" >= 0)
    `)
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable('Orders')
  },
}
