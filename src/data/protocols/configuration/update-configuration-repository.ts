export interface UpdateConfigurationRepository {
  updateConfiguration: (request: UpdateConfigurationRepository.Request) => Promise<UpdateConfigurationRepository.Response>
}

export namespace UpdateConfigurationRepository {
  export type Request = {
    deliveryFee: number
    storeStatus: string
    geminiApiKey: string
    restaurantName: string
    whatsappKey: string
    whatsappPhoneId: string
    whatsappAccountId: string
  }

  export type Response = {
    id: number
    config: {
      deliveryFee: number
      storeStatus: string
      whatsappKey: string
      geminiApiKey: string
      restaurantName: string
      whatsappPhoneId: string
      whatsappAccountId: string
    }
    updatedAt: string
  }
}
