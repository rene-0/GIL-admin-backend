import { Date } from "../value-objects/Date"

export class Conversation {
  private readonly _createdAt: Date
  private readonly _updatedAt: Date

  constructor(
    private readonly _id: string,
    private readonly _contactId: string,
    private readonly _adminId: string | null,
    private readonly _status: "open" | "closed",
    private readonly _mode: "ai" | "agent",
    _createdAtString: string,
    _updatedAtString: string,
  ) {
    this._createdAt = new Date(_createdAtString)
    this._updatedAt = new Date(_updatedAtString)
  }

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
      createdAt: this.createdAt.formattedDate,
      updatedAt: this.updatedAt.formattedDate,
    }
  }
}
