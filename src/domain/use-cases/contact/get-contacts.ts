import { Contact } from "../../models/entities/Contact"

export interface IGetContacts {
  getContacts: () => Promise<IGetContacts.Response>
}

export namespace IGetContacts {
  export type Response = Contact[]
}
