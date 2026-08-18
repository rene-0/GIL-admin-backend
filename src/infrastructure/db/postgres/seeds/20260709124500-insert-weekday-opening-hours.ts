import { QueryInterface } from "sequelize"

const days = [
  { id: 1, name: "Segunda-feira" },
  { id: 2, name: "Terça-feira" },
  { id: 3, name: "Quarta-feira" },
  { id: 4, name: "Quinta-feira" },
  { id: 5, name: "Sexta-feira" },
  { id: 6, name: "Sábado" },
  { id: 7, name: "Domingo" },
]

export = {
  up: async (queryInterface: QueryInterface) => {
    const now = new Date()

    // Insert OpeningHours
    await queryInterface.bulkInsert(
      "OpeningHours",
      days.map((d) => ({
        id: d.id,
        enabled: true,
        name: d.name,
        createdAt: now,
        updatedAt: now,
      })),
      {},
    )

    // Create two periods per day: 08:00-12:00 and 13:00-17:00
    const periods: any[] = []
    let pid = 1
    for (const d of days) {
      periods.push({
        // id: String(pid++),
        openingHourId: d.id,
        start: "08:00:00",
        end: "12:00:00",
        createdAt: now,
        updatedAt: now,
      })

      periods.push({
        // id: String(pid++),
        openingHourId: d.id,
        start: "13:00:00",
        end: "17:00:00",
        createdAt: now,
        updatedAt: now,
      })
    }

    await queryInterface.bulkInsert("OpeningPeriods", periods, {})
  },

  down: async (queryInterface: QueryInterface) => {
    // Delete periods for the inserted openingHourIds
    await queryInterface.bulkDelete("OpeningPeriods", { openingHourId: [1, 2, 3, 4, 5] }, {})
    await queryInterface.bulkDelete("OpeningHours", { id: [1, 2, 3, 4, 5] }, {})
  },
}
