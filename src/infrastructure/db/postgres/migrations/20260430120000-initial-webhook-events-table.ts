import { DataTypes, QueryInterface, Sequelize } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("webhook_events", {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      source: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "whatsapp",
      },
      event_type: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      payload: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      payload_hash: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true,
      },
      phone_number_id: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      wa_id: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      received_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("NOW()"),
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("NOW()"),
      },
    })

    await queryInterface.addIndex("webhook_events", ["received_at"], {
      name: "idx_webhook_events_received_at",
    })

    await queryInterface.addIndex("webhook_events", ["source"], {
      name: "idx_webhook_events_source",
    })

    await queryInterface.addIndex("webhook_events", ["phone_number_id"], {
      name: "idx_webhook_events_phone_number",
    })

    await queryInterface.addIndex("webhook_events", ["wa_id"], {
      name: "idx_webhook_events_wa_id",
    })

    await queryInterface.sequelize.query(`
      CREATE INDEX idx_webhook_events_payload_gin
      ON webhook_events
      USING gin (payload);
    `)

    await queryInterface.addIndex("webhook_events", ["payload_hash"], {
      name: "idx_webhook_events_payload_hash",
    })
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("webhook_events")
  },
}
