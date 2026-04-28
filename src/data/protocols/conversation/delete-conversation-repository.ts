export interface DeleteConversationRepository {
  deleteConversation: (request: DeleteConversationRepository.Request) => Promise<DeleteConversationRepository.Response | null>
}

export namespace DeleteConversationRepository {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
