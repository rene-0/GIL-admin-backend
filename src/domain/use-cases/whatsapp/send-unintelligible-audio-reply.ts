export interface ISendUnintelligibleAudioReply {
  sendUnintelligibleAudioReply: (request: ISendUnintelligibleAudioReply.Request) => Promise<ISendUnintelligibleAudioReply.Response>
}

export namespace ISendUnintelligibleAudioReply {
  export type Request = {
    conversationId: string
    messages: Message[]
  }

  type Message = {
    id: string
    content: string
    type: string
    from: string
    sender: 'ai' | 'agent' | 'customer' | 'automatic-schedule-reply' | 'automatic-message-type-reply' | 'automatic-unintelligible-audio-reply'
    adminId: string | null
    contactId: string
    conversationId: string
    sentAt: string
    createdAt: string
    updatedAt: string
    transcription: string | null
    transcriptionStatus: 'pending' | 'completed' | 'unintelligible' | 'failed' | null
    mediaUrl: string | null
    mediaId: string | null
    mediaMimeType: string | null
  }

  export type Response = boolean
}
