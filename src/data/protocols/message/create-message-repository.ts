import { Transaction } from 'sequelize'
import { AudioTranscriptionStatus } from '../../../domain/constants/audio-transcription'

export interface CreateMessageRepository {
  createMessage(request: CreateMessageRepository.Request, transaction?: Transaction): Promise<CreateMessageRepository.Response | null>
}

export namespace CreateMessageRepository {
  export type Request = {
    id: string
    content: string
    transcription?: string
    transcriptionStatus?: AudioTranscriptionStatus
    mediaUrl?: string
    mediaId?: string
    mediaMimeType?: string
    type: string
    adminId?: string
    from: string
    contactId: string
    conversationId: string
    sender: string
    sentAt: string
  }

  export type Response = {
    id: string
    content: string
    transcription: string | null
    transcriptionStatus: AudioTranscriptionStatus
    mediaUrl: string | null
    mediaId: string | null
    mediaMimeType: string | null
    type: string
    adminId: string
    from: string
    contactId: string
    conversationId: string
    sender: 'agent' | 'customer' | 'ai'
    sentAt: string
    createdAt: string
    updatedAt: string
  }
}
