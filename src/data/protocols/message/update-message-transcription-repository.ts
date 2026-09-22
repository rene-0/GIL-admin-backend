import { Transaction } from "sequelize"
import { AudioTranscriptionStatus } from "../../../domain/constants/audio-transcription"

export interface UpdateMessageTranscriptionRepository {
  updateMessageTranscription(
    request: UpdateMessageTranscriptionRepository.Request,
    transaction?: Transaction,
  ): Promise<void>
}

export namespace UpdateMessageTranscriptionRepository {
  export type Request = {
    id: string
    transcription?: string
    transcriptionStatus: AudioTranscriptionStatus
  }
}
