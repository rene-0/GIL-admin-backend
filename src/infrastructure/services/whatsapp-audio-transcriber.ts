import { TranscribeAudio } from '../../data/protocols/whatsapp/transcribe-audio'
import { GeminiClient } from '../db/postgres/helpers/gemini/gemini-client'
import { WhatsappClient } from '../db/postgres/helpers/whatsapp-client'

export class WhatsappAudioTranscriber implements TranscribeAudio {
  async transcribeAudio({ configuration, mediaId, mimeType, productsMenu }: TranscribeAudio.Request): Promise<string> {
    const whatsappClient = new WhatsappClient(configuration.configuration.whatsappKey, configuration.configuration.whatsappPhoneId)
    const audioBuffer = await whatsappClient.downloadMedia(mediaId)
    // To do: Products menu should be cached
    return await new GeminiClient(configuration, productsMenu || [], []).transcribeAudio(audioBuffer, mimeType)
  }
}
