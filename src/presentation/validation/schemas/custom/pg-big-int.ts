import Joi from "joi"

export const PG_BIGINT_POSITIVE = Joi.string()
  .pattern(/^[0-9]+$/)
  .custom((value, helpers) => {
    const normalized = value.replace(/^0+(?=\d)/, "")

    try {
      const n = BigInt(normalized)
      if (n <= 0n) return helpers.error("number.positive")
      if (n > 9223372036854775807n) return helpers.error("number.max")
      return normalized
    } catch {
      return helpers.error("any.invalid")
    }
  }, "Postgres BIGINT positive validation")
