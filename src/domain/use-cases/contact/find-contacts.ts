import { Contact } from "../../models/entities/Contact"

export interface IFindContacts {
  findContacts(request: IFindContacts.Request): Promise<IFindContacts.Response>
}

export namespace IFindContacts {
  export type Request = {
    query: string
  }

  export type Response = Contact[]
}
