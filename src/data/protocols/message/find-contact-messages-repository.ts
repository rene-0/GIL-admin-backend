import { AudioTranscriptionStatus } from '../../../domain/constants/audio-transcription'

export interface FindContactMessagesRepository {
  findContactMessages(request: FindContactMessagesRepository.Request): Promise<FindContactMessagesRepository.Response>
}

export namespace FindContactMessagesRepository {
  export type Request = {
    contactId: string
    offset?: number
    limit?: number
  }

  export type Response = Array<{
    id: string
    content: string
    transcription: string | null
    transcriptionStatus: AudioTranscriptionStatus | null
    mediaUrl: string | null
    mediaId: string | null
    mediaMimeType: string | null
    type: string
    from: string
    contactId: string
    adminId: string
    conversationId: string
    sender: 'agent' | 'customer' | 'ai'
    sentAt: string
    createdAt: string
    updatedAt: string
  }>
}
