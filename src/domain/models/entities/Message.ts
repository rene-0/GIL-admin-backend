export class Message {
  constructor(
    private readonly _id: string,
    private readonly _content: string,
    private readonly _type: string,
    private readonly _from: string,
    // Maybe categorizer the automatic messages in a better way. Instead of using 'sender'
    private readonly _sender: 'agent' | 'customer' | 'ai' | 'automatic-schedule-reply' | 'automatic-message-type-reply' | 'automatic-unintelligible-audio-reply',
    private readonly _adminId: string | null,
    private readonly _contactId: string,
    private readonly _conversationId: string,
    private readonly _sentAt: string,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _transcription: string | null = null,
    private readonly _transcriptionStatus: 'pending' | 'completed' | 'unintelligible' | 'failed' | null = null,
    private readonly _mediaUrl: string | null = null,
    private readonly _mediaId: string | null = null,
    private readonly _mediaMimeType: string | null = null,
  ) {}

  get id() {
    return this._id
  }

  get content() {
    return this._content
  }

  get type() {
    return this._type
  }

  get from() {
    return this._from
  }

  get sender() {
    return this._sender
  }

  get adminId() {
    return this._adminId
  }

  get contactId() {
    return this._contactId
  }

  get conversationId() {
    return this._conversationId
  }

  get sentAt() {
    return this._sentAt
  }

  get createdAt() {
    return this._createdAt
  }

  get updatedAt() {
    return this._updatedAt
  }

  get transcription() {
    return this._transcription
  }

  get transcriptionStatus() {
    return this._transcriptionStatus
  }

  get mediaUrl() {
    return this._mediaUrl
  }

  get mediaId() {
    return this._mediaId
  }

  get mediaMimeType() {
    return this._mediaMimeType
  }

  toJson() {
    return {
      id: this.id,
      content: this.content,
      type: this.type,
      from: this.from,
      sender: this.sender,
      adminId: this.adminId,
      contactId: this.contactId,
      conversationId: this.conversationId,
      sentAt: this.sentAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      transcription: this.transcription,
      transcriptionStatus: this.transcriptionStatus,
      mediaUrl: this.mediaUrl,
      mediaId: this.mediaId,
      mediaMimeType: this.mediaMimeType,
    }
  }

  toJSON() {
    return this.toJson()
  }
}
