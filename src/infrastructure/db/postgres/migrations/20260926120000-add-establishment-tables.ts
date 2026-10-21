import { DataTypes, QueryInterface, Sequelize } from 'sequelize'

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'EstablishmentTables',
        {
          id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true, allowNull: false },
          name: { type: DataTypes.STRING(60), allowNull: false },
          active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
          createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
          updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
        },
        { transaction },
      )
      await queryInterface.sequelize.query('CREATE UNIQUE INDEX "establishment_tables_name_unique" ON "EstablishmentTables" (LOWER(TRIM(name)))', {
        transaction,
      })
      await queryInterface.addColumn(
        'Orders',
        'tableId',
        {
          type: DataTypes.BIGINT,
          allowNull: true,
          references: { model: 'EstablishmentTables', key: 'id' },
          onDelete: 'RESTRICT',
          onUpdate: 'CASCADE',
        },
        { transaction },
      )
      await queryInterface.addIndex('Orders', ['tableId'], { transaction })
      await queryInterface.sequelize.query(
        `ALTER TABLE "Orders" ADD CONSTRAINT "orders_table_dine_in_only" CHECK ("tableId" IS NULL OR "deliveryType" = 'dine_in')`,
        { transaction },
      )
    })
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeConstraint('Orders', 'orders_table_dine_in_only', { transaction })
      await queryInterface.removeColumn('Orders', 'tableId', { transaction })
      await queryInterface.dropTable('EstablishmentTables', { transaction })
    })
  },
}
