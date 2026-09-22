import { Configuration } from '../../../domain/models/entities/Configuration'

export interface TranscribeAudio {
  transcribeAudio(request: TranscribeAudio.Request): Promise<string>
}

export namespace TranscribeAudio {
  export type Request = {
    configuration: Configuration
    mediaId: string
    mimeType: string
    productsMenu?: Product[]
  }

  type Product = {
    id: string
    name: string
    price: number
    ingredients: Ingredient[]
    createdAt: string
    updatedAt: string
  }

  type Ingredient = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}
