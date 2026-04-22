import { DataTypes, QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    const transaction = await queryInterface.sequelize.transaction()

    try {
      await queryInterface.changeColumn(
        "Orders",
        "userId",
        {
          type: DataTypes.BIGINT,
          allowNull: true,
          references: {
            model: "Users",
            key: "id",
          },
        },
        { transaction },
      )

      await queryInterface.addColumn(
        "Orders",
        "adminId",
        {
          type: DataTypes.BIGINT,
          allowNull: true,
          references: {
            model: "Admins",
            key: "id",
          },
        },
        { transaction },
      )

      await queryInterface.sequelize.query(
        `
        ALTER TABLE "Orders"
        ADD CONSTRAINT check_user_or_admin_not_null
        CHECK (
          ("userId" IS NOT NULL AND "adminId" IS NULL) OR
          ("userId" IS NULL AND "adminId" IS NOT NULL)
        )
      `,
        { transaction },
      )

      await transaction.commit()
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  },

  down: async (queryInterface: QueryInterface) => {
    const transaction = await queryInterface.sequelize.transaction()

    try {
      await queryInterface.sequelize.query(
        `
        ALTER TABLE "Orders"
        DROP CONSTRAINT IF EXISTS check_user_or_admin_not_null
      `,
        { transaction },
      )

      await queryInterface.removeColumn("Orders", "adminId", { transaction })

      await queryInterface.changeColumn(
        "Orders",
        "userId",
        {
          type: DataTypes.BIGINT,
          allowNull: false,
          references: {
            model: "Users",
            key: "id",
          },
        },
        { transaction },
      )

      await transaction.commit()
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  },
}
