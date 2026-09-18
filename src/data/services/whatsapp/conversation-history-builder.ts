import { UNINTELLIGIBLE_AUDIO_TRANSCRIPTION } from '../../../domain/constants/audio-transcription'
import { Content } from '../../../infrastructure/db/postgres/helpers/gemini/gemini-client'
import { GetConversationHistoryRepository } from '../../protocols/message/get-conversation-history-repository'

export class ConversationHistoryBuilder {
  constructor(private readonly messageRepository: GetConversationHistoryRepository) {}

  async build({ conversationId }: ConversationHistoryBuilder.Request): Promise<ConversationHistoryBuilder.Response> {
    const messages = await this.messageRepository.getConversationHistory({ conversationId })

    const history: Content[] = messages
      .filter(
        ({ type, transcriptionStatus, transcription }) =>
          type !== 'audio' || (transcriptionStatus !== 'unintelligible' && transcription !== UNINTELLIGIBLE_AUDIO_TRANSCRIPTION),
      )
      .reverse()
      .map(({ sender, content, transcription, type }) => ({
        role: sender === 'customer' ? 'user' : 'model',
        parts: [{ text: type === 'audio' ? transcription! : content }],
      }))

    return { history }
  }
}

export namespace ConversationHistoryBuilder {
  export type Request = {
    conversationId: string
  }

  export type Response = {
    history: Content[]
  }
}
