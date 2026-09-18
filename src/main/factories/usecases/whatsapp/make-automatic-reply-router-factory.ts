import { AutomaticReplyRouter } from '../../../../data/use-cases/whatsapp/automatic-reply-router'
import { makeSendGeminiReply } from './make-send-gemini-reply-factory'
import { makeSendScheduleReply } from './make-send-schedule-reply-factory'
import { makeSendUnintelligibleAudioReply } from './make-send-unintelligible-audio-reply'

export const makeAutomaticReplyRouter = () => new AutomaticReplyRouter(makeSendScheduleReply(), makeSendGeminiReply(), makeSendUnintelligibleAudioReply())
