import { Date } from "../value-objects/Date"

export class Message {
  private readonly _createdAt: Date
  private readonly _updatedAt: Date

  constructor(
    private readonly _id: string,
    private readonly _content: string,
    private readonly _type: string,
    private readonly _from: string,
    private readonly _sender: "agent" | "customer" | "ai",
    private readonly _adminId: string | null,
    private readonly _contactId: string,
    private readonly _conversationId: string,
    _createdAtString: string,
    _updatedAtString: string,
  ) {
    this._createdAt = new Date(_createdAtString)
    this._updatedAt = new Date(_updatedAtString)
  }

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
      createdAt: this.createdAt.formattedDate,
      updatedAt: this.updatedAt.formattedDate,
    }
  }

  toJSON() {
    return this.toJson()
  }
}
