export class Message {
  constructor(
    private readonly _id: string,
    private readonly _content: string,
    private readonly _type: string,
    private readonly _from: string,
    private readonly _sender: "agent" | "customer" | "ai" | "automatic-schedule-reply" | "automatic-message-type-reply",
    private readonly _adminId: string | null,
    private readonly _contactId: string,
    private readonly _conversationId: string,
    private readonly _sentAt: string,
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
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
    }
  }

  toJSON() {
    return this.toJson()
  }
}
