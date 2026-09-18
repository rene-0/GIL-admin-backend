import { Transaction } from "sequelize"
import { AudioTranscriptionStatus } from "../../../domain/constants/audio-transcription"

export interface GetConversationHistoryRepository {
  getConversationHistory(
    request: GetConversationHistoryRepository.Request,
    transaction?: Transaction,
  ): Promise<GetConversationHistoryRepository.Response>
}

export namespace GetConversationHistoryRepository {
  export type Request = {
    conversationId: string
  }

  export type Response = Array<{
    id: string
    content: string
    transcription: string | null
    transcriptionStatus: AudioTranscriptionStatus | null
    type: string
    mediaId: string | null
    mediaMimeType: string | null
    from: string
    contactId: string
    adminId: string
    conversationId: string
    sender: "agent" | "customer" | "ai"
    sentAt: string
    createdAt: string
    updatedAt: string
  }>
}
