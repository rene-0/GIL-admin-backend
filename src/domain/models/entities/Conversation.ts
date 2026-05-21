import { Contact } from "./Contact"
import { Message } from "./Message"

export class Conversation {
  constructor(
    private readonly _id: string,
    private readonly _contactId: string,
    private readonly _adminId: string | null,
    private readonly _status: "open" | "closed",
    private readonly _mode: "ai" | "agent",
    private readonly _createdAt: string,
    private readonly _updatedAt: string,
    private readonly _contact: Contact,
    private readonly _message?: Message,
  ) {}

  get id() {
    return this._id
  }

  get contactId() {
    return this._contactId
  }

  get adminId() {
    return this._adminId
  }

  get status() {
    return this._status
  }

  get mode() {
    return this._mode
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
      contactId: this.contactId,
      adminId: this.adminId,
      status: this.status,
      mode: this.mode,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      contact: this._contact.toJson(),
      message: this._message?.toJson(),
    }
  }
}
