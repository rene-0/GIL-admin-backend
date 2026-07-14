export interface GetConfigurationRepository {
  getConfiguration: () => Promise<GetConfigurationRepository.Response | null>
}

export namespace GetConfigurationRepository {
  export type Response = {
    id: number
    config: {
      deliveryFee: number
      storeStatus: string
      restaurantName: string
      whatsappKey: string
      geminiApiKey: string
      whatsappPhoneId: string
      whatsappAccountId: string
    }
    updatedAt: string
  }
}
