type Configs = {
  deliveryFee: number
  storeStatus: string
  whatsappKey: string
  geminiApiKey: string
  restaurantName: string
  whatsappPhoneId: string
  whatsappAccountId: string
}

export class Configuration {
  constructor(
    private readonly _id: number,
    private readonly _configuration: string | Configs,
    private readonly _updatedAt: string,
  ) {}

  get id() {
    return this._id
  }

  get configuration() {
    return this._configuration && typeof this._configuration === "string"
      ? (JSON.parse(this._configuration) as Configs)
      : (this._configuration as Configs)
  }

  get updatedAt() {
    return this._updatedAt
  }

  toJson() {
    return {
      id: this.id,
      configuration: this.configuration,
      updatedAt: this.updatedAt,
    }
  }
}
