import { QueryInterface } from "sequelize"

export = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.bulkInsert(
      "Configurations",
      [
        {
          id: 1,
          config: JSON.stringify({
            restaurantName: "Restaurante",
            deliveryFee: 8.5,
            whatsappKey: "",
            whatsappPhoneId: "",
            whatsappAccountId: "",
            geminiApiKey: "",
            storeStatus: "automatic",
          }),
          updatedAt: new Date(),
        },
      ],
      {},
    )
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.bulkDelete("Configurations", { id: 1 }, {})
  },
}
