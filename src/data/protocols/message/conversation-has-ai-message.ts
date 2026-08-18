export interface ConversationHasAIMessageRepository {
  conversationHasAIMessage(request: ConversationHasAIMessageRepository.Request): Promise<ConversationHasAIMessageRepository.Response>
}

export namespace ConversationHasAIMessageRepository {
  export type Request = {
    conversationId: string
  }

  export type Response = boolean
}
