import { Schema } from "joi"
import { messages } from "joi-translation-pt-br"
export class SchemaValidator implements ISchemaValidator {
  constructor(private readonly schema: Schema) {}

  validate(input: any) {
    const { error, value } = this.schema.validate(input, { abortEarly: false, stripUnknown: true, messages })
    const errors = error ? error.details.map((detail) => ({ message: detail.message, field: detail.path.join('.') })) : []
    return { value, errors, isValid: errors.length === 0 }
  }
}

export interface ISchemaValidator {
  validate(input: any): ValidationResult
}

type ValidationResult = {
  value: Record<string, any>
  errors: Array<{ message: string; field?: string }>
  isValid: boolean
}
